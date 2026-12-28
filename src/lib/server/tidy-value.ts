import type { FactName } from "@/lib/facts";

/** Puts a value the AI read into the one form the checks and rules expect. It changes how a value is written, never what it says. */
type Tidy = (value: string) => string;

const choice: Tidy = (value) => value.toLowerCase().replace(/\s+/g, "_");
const wholeNumber: Tidy = (value) => value.replace(/^(\d+)[\s-]*(?:months?|days?|nights?)$/i, "$1");
const dates: Tidy = (value) => value.split(",").map((date) => date.trim()).join(",");
const rupees: Tidy = (value) => value.replace(/^(?:rs\b\.?|inr\b|₹)\s*/i, "").replace(/\s*\/-$/, "").replace(/(?<=\d),(?=\d)/g, "");
const percent: Tidy = (value) => value.replace(/\s*(?:%|per\s?cent)$/i, "%");
const clauseNumber: Tidy = (value) => value.replace(/^clause\s*/i, "").replace(/[\s.]+$/, "");
const asWritten: Tidy = (value) => value;

const TIDY: Record<FactName | "billLine", Tidy> = {
  insurerReason: choice,
  insurerClause: clauseNumber,
  policyClause: clauseNumber,
  clauseKind: choice,
  requiredMonths: wholeNumber,
  policyStart: dates,
  continuousCover: choice,
  renewalDates: dates,
  admissionDate: dates,
  conditionCovered: choice,
  accidentException: choice,
  accidentStatus: choice,
  lookBackMonths: wholeNumber,
  firstDiagnosis: dates,
  sumInsured: rupees,
  roomClause: clauseNumber,
  roomLimit: (value) => (/%|cent$/i.test(value) ? percent(value) : rupees(value).toLowerCase()),
  deductionClause: clauseNumber,
  reducedCharges: asWritten,
  exemptCharges: asWritten,
  coPayment: percent,
  roomRent: rupees,
  stayDays: wholeNumber,
  billTotal: rupees,
  otherRoomRent: rupees,
  billLine: rupees,
};

export const tidyValue = (name: FactName | "billLine", value: string): string => TIDY[name](value.trim());
