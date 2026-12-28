import type { Outcome, FactName, Facts, Failure, FailReason, Paper } from "@/lib/facts";

const PAPERS_FOR: Record<Failure["fact"], Paper[]> = {
  insurerReason: ["REJECTION_LETTER"],
  insurerClause: ["REJECTION_LETTER"],
  policyClause: ["POLICY"],
  clauseKind: ["POLICY"],
  requiredMonths: ["POLICY"],
  policyStart: ["POLICY"],
  continuousCover: ["RENEWAL_PROOF"],
  renewalDates: ["RENEWAL_PROOF"],
  admissionDate: ["HOSPITAL_NOTE"],
  conditionCovered: ["HOSPITAL_NOTE"],
  accidentException: ["POLICY"],
  accidentStatus: ["HOSPITAL_NOTE"],
  lookBackMonths: ["POLICY"],
  firstDiagnosis: ["INSURER_RECORD", "FIRST_DIAGNOSIS_RECORD", "PROPOSAL_FORM"],
  sumInsured: ["POLICY"],
  roomClause: ["POLICY"],
  roomLimit: ["POLICY"],
  deductionClause: ["POLICY"],
  reducedCharges: ["POLICY"],
  exemptCharges: ["POLICY"],
  coPayment: ["POLICY"],
  roomRent: ["HOSPITAL_ESTIMATE"],
  stayDays: ["HOSPITAL_ESTIMATE"],
  billTotal: ["HOSPITAL_ESTIMATE"],
  billLines: ["HOSPITAL_ESTIMATE"],
  otherRoomRent: ["HOSPITAL_ESTIMATE"],
};

/** Collects every key fact that failed, with its reason and the papers that would settle it. */
export class Failures {
  readonly list: Failure[] = [];

  constructor(private readonly facts: Facts) {}

  add(fact: Failure["fact"], reason: FailReason) {
    const page = fact === "billLines" ? (this.facts.billTotal.page ?? null) : this.facts[fact].page;
    this.list.push({ fact, reason, papers: PAPERS_FOR[fact], page });
  }

  requireProven(names: FactName[]) {
    for (const name of names) {
      const { state } = this.facts[name];
      if (state !== "PROVEN") this.add(name, state);
    }
  }

  get any() {
    return this.list.length > 0;
  }

  needMorePapers(numbers: Partial<Outcome> = {}): Outcome {
    return { ...NO_NUMBERS, ...numbers, verdict: "NEED_MORE_PAPERS", basis: "FACTS_MISSING", failures: this.list };
  }
}

export const NO_NUMBERS = { completedMonths: null, requiredMonths: null, waitEnds: null, cost: null };
