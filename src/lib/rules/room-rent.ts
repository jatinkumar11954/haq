import type { BillLine, Cost, Outcome, Facts, FailReason } from "@/lib/facts";
import { Failures, NO_NUMBERS } from "./failures";
import { proportion, toPaise, toPercentHundredths } from "./money";

type MoneyFact = "sumInsured" | "roomLimit" | "roomRent" | "billTotal" | "otherRoomRent";

/** Only call this for proven facts, whose form has already been checked. */
const paiseOf = (facts: Facts, name: MoneyFact): number => toPaise(facts[name].value!)!;

const isUnclearFact = (state: string): state is FailReason => state !== "PROVEN" && state !== "MISSING";

/** Works out the family's share when the chosen room costs more than the policy allows. */
export function decideRoomRent(facts: Facts): Outcome {
  const failures = new Failures(facts);

  const limitPerDay = readLimit(facts, failures);
  if (limitPerDay === null) return failures.needMorePapers();

  const rentPerDay = paiseOf(facts, "roomRent");
  requireKnownCoPayment(facts, failures);
  if (failures.any) return failures.needMorePapers();
  if (rentPerDay <= limitPerDay) {
    requireReadableTotals(facts, failures);
    return failures.any ? failures.needMorePapers() : decideWithinLimit(facts, limitPerDay, rentPerDay);
  }

  // The room is over the limit, so the whole bill and the deduction rule must be proven too.
  requireBillFacts(facts, failures);
  if (failures.any) return failures.needMorePapers();
  requireBillAddsUp(facts, failures);
  if (failures.any) return failures.needMorePapers();

  const share = calculateShare(facts, limitPerDay, rentPerDay);
  const otherRoom = facts.otherRoomRent.state === "PROVEN" ? paiseOf(facts, "otherRoomRent") : null;
  const otherRoomPerDay = otherRoom !== null && otherRoom <= limitPerDay ? otherRoom : null;
  return costOutcome("ROOM_OVER_LIMIT", { limitPerDay, rentPerDay, share, otherRoomPerDay });
}

const costOutcome = (basis: Outcome["basis"], cost: Cost): Outcome => ({
  ...NO_NUMBERS,
  verdict: "COST_WARNING",
  basis,
  cost,
  failures: [],
});

/** The room itself is fine, but a bill above the sum insured still costs the family money. */
function decideWithinLimit(facts: Facts, limitPerDay: number, rentPerDay: number): Outcome {
  const base = { limitPerDay, rentPerDay, otherRoomPerDay: null };
  const isKnown = facts.sumInsured.state === "PROVEN" && facts.billTotal.state === "PROVEN";
  const total = isKnown ? paiseOf(facts, "billTotal") : 0;
  const insurer = isKnown ? Math.min(total, paiseOf(facts, "sumInsured")) : 0;
  if (total === insurer) return costOutcome("ROOM_WITHIN_LIMIT", { ...base, share: null });

  const noDeductions = { days: 0, roomDifference: 0, reducedCharges: 0, reducedDifference: 0 };
  const share = { ...noDeductions, overSumInsured: total - insurer, total, insurer, family: total - insurer };
  return costOutcome("OVER_SUM_INSURED", { ...base, share });
}

/** A total or sum insured that is there but unclear could hide a bill above the sum insured. */
function requireReadableTotals(facts: Facts, failures: Failures): void {
  for (const name of ["sumInsured", "billTotal"] as const) {
    const { state } = facts[name];
    if (isUnclearFact(state)) failures.add(name, state);
  }
}

/** The policy need not mention a co-payment. If it does, Haq cannot work out the family's share yet. */
function requireKnownCoPayment({ coPayment }: Facts, failures: Failures): void {
  if (isUnclearFact(coPayment.state)) failures.add("coPayment", coPayment.state);
  if (coPayment.state === "PROVEN" && coPayment.value !== "0%") failures.add("coPayment", "NOT_SUPPORTED");
}

/** The daily limit in paise, or null after recording what is missing. */
function readLimit(facts: Facts, failures: Failures): number | null {
  failures.requireProven(["roomClause", "roomLimit", "roomRent"]);
  if (failures.any) return null;

  const percent = toPercentHundredths(facts.roomLimit.value!);
  if (percent) {
    failures.requireProven(["sumInsured"]);
    return failures.any ? null : proportion(paiseOf(facts, "sumInsured"), percent, 10_000);
  }
  const fixed = toPaise(facts.roomLimit.value!);
  if (!fixed) failures.add("roomLimit", "NOT_SUPPORTED");
  return fixed || null;
}

function requireBillFacts(facts: Facts, failures: Failures): void {
  failures.requireProven(["sumInsured", "deductionClause", "reducedCharges", "stayDays", "billTotal"]);

  // The policy need not list these. If it seems to, Haq must know what it says.
  const { state } = facts.exemptCharges;
  if (isUnclearFact(state)) failures.add("exemptCharges", state);

  if (facts.billLines.length === 0) failures.add("billLines", "MISSING");
  const badLine = facts.billLines.find(({ state }) => state !== "PROVEN");
  if (badLine) failures.add("billLines", badLine.state as FailReason);
}

const sumOf = (lines: BillLine[], kind: BillLine["kind"]): number =>
  lines.filter((line) => line.kind === kind).reduce((sum, line) => sum + toPaise(line.value!)!, 0);

function requireBillAddsUp({ billLines, ...facts }: Facts, failures: Failures): void {
  // A line that mixes reduced and other charges cannot be split without guessing.
  if (billLines.some(({ kind }) => kind === "unclear")) {
    failures.add("billLines", "UNCLEAR_SPLIT");
    return;
  }
  const room = sumOf(billLines, "room");
  const roomExpected = toPaise(facts.roomRent.value!)! * Number(facts.stayDays.value);
  const all = room + sumOf(billLines, "reduced") + sumOf(billLines, "not_reduced");
  if (room !== roomExpected || all !== toPaise(facts.billTotal.value!)) failures.add("billTotal", "CONFLICTING");
}

function calculateShare(facts: Facts, limitPerDay: number, rentPerDay: number): Cost["share"] {
  const days = Number(facts.stayDays.value);
  const total = paiseOf(facts, "billTotal");
  const reducedCharges = sumOf(facts.billLines, "reduced");
  const roomDifference = (rentPerDay - limitPerDay) * days;
  const reducedDifference = reducedCharges - proportion(reducedCharges, limitPerDay, rentPerDay);
  const payable = total - roomDifference - reducedDifference;
  const insurer = Math.min(payable, paiseOf(facts, "sumInsured"));
  return {
    days,
    roomDifference,
    reducedCharges,
    reducedDifference,
    overSumInsured: payable - insurer,
    total,
    insurer,
    family: total - insurer,
  };
}
