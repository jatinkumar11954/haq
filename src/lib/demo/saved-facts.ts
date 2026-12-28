import { FACT_NAMES, type BillLine, type Fact, type FactName, type Facts } from "@/lib/facts";

// Copied by hand from the four made-up sample papers. They are not output from a live AI,
// and must always be shown with the "not live AI" label.

export const SAMPLE_IDS = ["wrong", "valid", "papers", "cost"] as const;
export type SampleId = (typeof SAMPLE_IDS)[number];

const proven = (value: string, page: number, quote: string): Fact => ({ state: "PROVEN", value, page, quote });
const missing: Fact = { state: "MISSING", value: null, page: null, quote: null };

/** Every fact not listed is missing from the paper. */
function savedFacts(facts: Partial<Facts>): Facts {
  const none = Object.fromEntries(FACT_NAMES.map((name) => [name, missing])) as Record<FactName, Fact>;
  return { ...none, billLines: [], ...facts };
}

const CLAUSE_4_2_B =
  "4.2(b) Listed conditions. Expenses for cataract, hernia, gallstones and joint replacement are not payable until 24 months of continuous cover have passed since the first policy start date. This does not apply to claims arising from an accident.";
const REASON_1 = "Your request is inadmissible under Clause 4.2(b): the 24-month waiting period for gallstones has not been completed.";

const WRONG_REJECTION = savedFacts({
  insurerReason: proven("waiting_period", 1, REASON_1),
  insurerClause: proven("4.2(b)", 1, REASON_1),
  policyClause: proven("4.2(b)", 2, CLAUSE_4_2_B),
  clauseKind: proven("listed_condition", 2, CLAUSE_4_2_B),
  requiredMonths: proven("24", 2, "not payable until 24 months of continuous cover have passed"),
  policyStart: proven("2023-03-10", 2, "First policy start date 10 March 2023"),
  continuousCover: proven("yes", 2, "No break in cover."),
  renewalDates: proven("2024-03-10,2025-03-10,2026-03-10", 2, "Renewed 10 March 2024, 10 March 2025 and 10 March 2026."),
  admissionDate: proven("2026-10-04", 3, "Admission date 4 October 2026"),
  conditionCovered: proven("yes", 2, "gallstones"),
  accidentException: proven("yes", 2, "This does not apply to claims arising from an accident."),
  accidentStatus: proven("no", 3, "Not caused by an accident."),
});

const REASON_2 = "Your request is inadmissible under Clause 4.2(b): the 24-month waiting period for cataract has not been completed.";

const VALID_REJECTION = savedFacts({
  insurerReason: proven("waiting_period", 1, REASON_2),
  insurerClause: proven("4.2(b)", 1, REASON_2),
  policyClause: proven("4.2(b)", 2, CLAUSE_4_2_B),
  clauseKind: proven("listed_condition", 2, CLAUSE_4_2_B),
  requiredMonths: proven("24", 2, "not payable until 24 months of continuous cover have passed"),
  policyStart: proven("2026-01-15", 2, "First policy start date 15 January 2026"),
  continuousCover: proven("yes", 2, "First policy year. No earlier policy was transferred."),
  admissionDate: proven("2026-11-12", 3, "Admission date 12 November 2026"),
  conditionCovered: proven("yes", 2, "cataract"),
  accidentException: proven("yes", 2, "This does not apply to claims arising from an accident."),
  accidentStatus: proven("no", 3, "Not caused by an accident."),
});

const REASON_3 =
  "Your request is inadmissible under Clause 4.2(a): high blood pressure is a pre-existing disease and the 36-month waiting period has not been completed.";
const CLAUSE_4_2_A =
  "4.2(a) Pre-existing diseases. Expenses for a pre-existing disease are not payable until 36 months of continuous cover have passed since the first policy start date. A pre-existing disease is one diagnosed, or treated on medical advice, within the 36 months before the first policy start date.";

const MISSING_PAPERS = savedFacts({
  insurerReason: proven("waiting_period", 1, REASON_3),
  insurerClause: proven("4.2(a)", 1, REASON_3),
  policyClause: proven("4.2(a)", 2, CLAUSE_4_2_A),
  clauseKind: proven("pre_existing", 2, CLAUSE_4_2_A),
  requiredMonths: proven("36", 2, "not payable until 36 months of continuous cover have passed"),
  policyStart: proven("2024-07-01", 2, "First policy start date 1 July 2024"),
  continuousCover: proven("yes", 2, "No break in cover."),
  renewalDates: proven("2025-07-01,2026-07-01", 2, "Renewed 1 July 2025 and 1 July 2026."),
  admissionDate: proven("2026-08-20", 3, "Admission date 20 August 2026"),
  accidentException: proven("no", 2, CLAUSE_4_2_A),
  lookBackMonths: proven("36", 2, "within the 36 months before the first policy start date"),
});

const CLAUSE_5_3 =
  "5.3 Proportionate deduction. If the actual room rent is higher than the limit in 5.1, associated medical charges are paid in the ratio of the room rent limit to the actual room rent. Associated medical charges are surgeon, anaesthetist, operation theatre, nursing and consultation charges. Medicines, implants and diagnostic tests are not reduced.";

const line = (kind: BillLine["kind"], label: string, value: string, printed: string): BillLine => ({
  ...proven(value, 2, `${label} ${printed}`),
  label,
  kind,
});

const ROOM_COST = savedFacts({
  sumInsured: proven("500000", 1, "Sum insured Rs 5,00,000"),
  roomClause: proven("5.1", 1, "5.1 Room rent. Room rent is payable up to 1% of the sum insured per day."),
  roomLimit: proven("1%", 1, "Room rent is payable up to 1% of the sum insured per day."),
  deductionClause: proven("5.3", 1, CLAUSE_5_3),
  reducedCharges: proven(
    "surgeon, anaesthetist, operation theatre, nursing, consultation",
    1,
    "Associated medical charges are surgeon, anaesthetist, operation theatre, nursing and consultation charges.",
  ),
  exemptCharges: proven("Medicines, implants, diagnostic tests", 1, "Medicines, implants and diagnostic tests are not reduced."),
  coPayment: proven("0%", 1, "Co-payment None"),
  policyStart: proven("2021-04-01", 1, "First policy start date 1 April 2021"),
  admissionDate: proven("2027-01-04", 2, "Planned admission 4 January 2027"),
  roomRent: proven("8000", 2, "Room selected Single deluxe, Rs 8,000 per day"),
  stayDays: proven("3", 2, "Expected stay 3 days"),
  billTotal: proven("284000", 2, "Total Rs 2,84,000"),
  otherRoomRent: proven("5000", 2, "Other room available: twin sharing, Rs 5,000 per day."),
  billLines: [
    line("room", "Room rent (3 days x Rs 8,000)", "24000", "Rs 24,000"),
    line("reduced", "Surgeon and anaesthetist", "120000", "Rs 1,20,000"),
    line("reduced", "Operation theatre", "50000", "Rs 50,000"),
    line("reduced", "Nursing and consultation", "30000", "Rs 30,000"),
    line("not_reduced", "Medicines, mesh implant and tests", "60000", "Rs 60,000"),
  ],
});

export const SAVED_FACTS: Record<SampleId, Facts> = {
  wrong: WRONG_REJECTION,
  valid: VALID_REJECTION,
  papers: MISSING_PAPERS,
  cost: ROOM_COST,
};
