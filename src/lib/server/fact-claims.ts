import type { BillLine, FactName } from "@/lib/facts";

/** Written as Indian papers print it, such as Rs 5,00,000. */
const rupees = (value: string) => `Rs ${Number(value).toLocaleString("en-IN")}`;

/** What the proof model is asked to confirm for each fact. */
export const CLAIM: Record<FactName, (value: string) => string> = {
  insurerReason: (v) =>
    v === "waiting_period"
      ? "the only reason the insurer gives for refusing is that a waiting period is not finished. It gives no separate reason, such as facts that were not disclosed"
      : "the insurer gives a reason for refusing other than a waiting period, or more than one reason",
  insurerClause: (v) => `the insurer relied on policy clause ${v}`,
  policyClause: (v) => `this is the policy's own clause ${v}`,
  clauseKind: (v) =>
    ({
      listed_condition: "the clause sets a waiting period for named illnesses or treatments",
      pre_existing: "the clause sets a waiting period for pre-existing diseases",
      initial: "the clause sets a first waiting period for all illnesses",
      other: "the clause is not a waiting period for illnesses",
    })[v] ?? "",
  requiredMonths: (v) => `the waiting period in the clause the insurer relied on is ${v} months`,
  policyStart: (v) => `the first policy, not a renewal, started on ${v} (YYYY-MM-DD)`,
  continuousCover: (v) =>
    v === "yes" ? "the cover had no break, or is still in its first policy year" : "the cover had a break",
  renewalDates: (v) => `the policy was renewed on exactly these dates (YYYY-MM-DD): ${v}`,
  admissionDate: (v) => `the patient's hospital admission is on ${v} (YYYY-MM-DD)`,
  // Not "covered", because in insurance that also means the claim is payable.
  conditionCovered: (v) =>
    `the clause the insurer relied on ${v === "yes" ? "names or describes" : "does not name or describe"} the illness diagnosed on the hospital page, and the quoted words are about that illness`,
  accidentException: (v) =>
    v === "yes"
      ? "the clause the insurer relied on does not apply to accidents"
      : "the clause the insurer relied on has no exception for accidents",
  // "Says in words", so an illness that merely sounds unlike an accident is not enough.
  accidentStatus: (v) => `the quote itself says in words that the patient's condition ${v === "yes" ? "was" : "was not"} caused by an accident`,
  lookBackMonths: (v) => `an illness counts as pre-existing if diagnosed or treated within ${v} months before the policy started`,
  firstDiagnosis: (v) => `the illness being treated was first diagnosed or treated on ${v} (YYYY-MM-DD)`,
  sumInsured: (v) => `the sum insured is ${rupees(v)}`,
  roomClause: (v) => `this is the policy's own clause ${v}, and it limits room rent`,
  roomLimit: (v) =>
    v === "other"
      ? "the room rent limit is not a single amount or a single per cent of the sum insured"
      : `the room rent limit per day is ${v.endsWith("%") ? `${v} of the sum insured` : rupees(v)}, with no other limit`,
  deductionClause: (v) => `this is the policy's own clause ${v}, and it reduces other charges when the room costs more than the limit`,
  reducedCharges: (v) => `these are all the charges the policy says are reduced: ${JSON.stringify(v)}`,
  exemptCharges: (v) => `these are charges the policy says are not reduced: ${JSON.stringify(v)}`,
  coPayment: (v) => (v === "0%" ? "there is no co-payment" : `the co-payment is ${v}`),
  roomRent: (v) => `the chosen room costs ${rupees(v)} per day`,
  stayDays: (v) => `the room is charged for ${v} days`,
  billTotal: (v) => `the total of the hospital estimate or bill is ${rupees(v)}`,
  otherRoomRent: (v) => `another room is available for ${rupees(v)} per day`,
};

const LINE_CLAIM: Record<BillLine["kind"], string> = {
  room: "it is room rent",
  reduced: "every charge in it is one the policy says is reduced",
  not_reduced: "no charge in it is one the policy says is reduced",
  unclear: "it is a charge on the bill",
};

export const billLineClaim = (kind: BillLine["kind"]) => (value: string) => `this bill line costs ${rupees(value)}, and ${LINE_CLAIM[kind]}`;
