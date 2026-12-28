import type { Outcome, FactName, Facts, FailReason } from "@/lib/facts";
import { addMonths, completedMonths } from "./dates";
import { Failures, NO_NUMBERS } from "./failures";

/** Needed before Haq can say anything about a waiting-period rejection. */
const KEY_FACTS: FactName[] = [
  "insurerReason",
  "insurerClause",
  "policyClause",
  "requiredMonths",
  "policyStart",
  "continuousCover",
  "admissionDate",
];

/** A renewal paid this many months early keeps the old due date. */
const EARLY_RENEWAL_MONTHS = 2;

const normalizeClause = (clause: string | null) => (clause ?? "").toLowerCase().replace(/clause|[\s.]+$|\s/g, "");

const sameClause = (a: string | null, b: string | null) => normalizeClause(a) === normalizeClause(b);

/**
 * Compares renewal dates with the yearly due dates. A late renewal conflicts with a
 * "no break" statement, and a last renewal that ended before admission leaves a gap.
 */
function renewalProblem(facts: Facts): FailReason | null {
  const { renewalDates, policyStart, admissionDate } = facts;
  // Without renewal dates, only an admission in the first policy year needs no proof of renewal.
  if (renewalDates.state === "MISSING") return admissionDate.value! < addMonths(policyStart.value!, 12) ? null : "MISSING";
  if (renewalDates.state !== "PROVEN") return renewalDates.state;
  let due = addMonths(policyStart.value!, 12);
  for (const date of renewalDates.value!.split(",").sort()) {
    if (date > admissionDate.value!) break;
    if (date > due) return "CONFLICTING";
    due = addMonths(date >= addMonths(due, -EARLY_RENEWAL_MONTHS) ? due : date, 12);
  }
  return admissionDate.value! >= due ? "MISSING" : null;
}

/** Proven facts can still disagree with each other. */
function addMismatches(facts: Facts, failures: Failures): void {
  if (facts.insurerReason.value !== "waiting_period") failures.add("insurerReason", "NOT_SUPPORTED");
  if (!sameClause(facts.insurerClause.value, facts.policyClause.value)) failures.add("policyClause", "CONFLICTING");
  if (facts.continuousCover.value !== "yes") failures.add("continuousCover", "CONFLICTING");
  if (facts.admissionDate.value! < facts.policyStart.value!) failures.add("admissionDate", "CONFLICTING");
  if (failures.any) return;

  const renewal = renewalProblem(facts);
  if (renewal) failures.add("renewalDates", renewal);
}

/** The insurer must be able to show that the clause covers this illness. */
function checkClauseApplies(facts: Facts, failures: Failures): void {
  if (facts.clauseKind.value === "listed_condition") {
    failures.requireProven(["conditionCovered"]);
    if (!failures.any && facts.conditionCovered.value !== "yes") failures.add("conditionCovered", "CONFLICTING");
    return;
  }
  if (facts.clauseKind.value !== "pre_existing") {
    failures.add("clauseKind", "NOT_SUPPORTED");
    return;
  }
  failures.requireProven(["lookBackMonths", "firstDiagnosis"]);
  if (failures.any) return;
  // Only a diagnosis or treatment inside the policy's look-back window proves the illness was pre-existing.
  const start = facts.policyStart.value!;
  const diagnosed = facts.firstDiagnosis.value!;
  const windowStart = addMonths(start, -Number(facts.lookBackMonths.value));
  if (diagnosed < windowStart || diagnosed >= start) failures.add("firstDiagnosis", "CONFLICTING");
}

export function decideWaitingPeriod(facts: Facts): Outcome {
  const failures = new Failures(facts);

  failures.requireProven(KEY_FACTS);
  if (failures.any) return failures.needMorePapers();

  addMismatches(facts, failures);
  if (failures.any) return failures.needMorePapers();

  const start = facts.policyStart.value!;
  const required = Number(facts.requiredMonths.value);
  const numbers = {
    ...NO_NUMBERS,
    completedMonths: completedMonths(start, facts.admissionDate.value!),
    requiredMonths: required,
    waitEnds: addMonths(start, required),
  };

  if (numbers.completedMonths >= required) {
    return { verdict: "LOOKS_WRONG", basis: "WAIT_COMPLETED", ...numbers, failures: [] };
  }

  // The wait is unfinished. The insurer is right only if the clause applies and no exception does.
  failures.requireProven(["clauseKind", "accidentException"]);
  if (facts.accidentException.state === "PROVEN" && facts.accidentException.value === "yes") {
    failures.requireProven(["accidentStatus"]);
  }
  if (failures.any) return failures.needMorePapers(numbers);

  if (facts.accidentException.value === "yes" && facts.accidentStatus.value === "yes") {
    return { verdict: "LOOKS_WRONG", basis: "ACCIDENT_EXCEPTION", ...numbers, failures: [] };
  }

  checkClauseApplies(facts, failures);
  if (failures.any) return failures.needMorePapers(numbers);

  return { verdict: "LOOKS_VALID", basis: "WAIT_NOT_COMPLETED", ...numbers, failures: [] };
}
