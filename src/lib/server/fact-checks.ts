import { MAX_QUOTE_LENGTH, MAX_VALUE_LENGTH } from "@/config/limits";
import type { BillLine, FactName } from "@/lib/facts";
import { datesInText, isIsoDate } from "@/lib/rules/dates";
import { numbersInText, toPaise, toPercentHundredths } from "@/lib/rules/money";
import type { ReadFact, ReadFacts, ReadLine } from "./read-papers";

/** `read` lets a fact be compared with the clause it should come from. */
export type Check = (value: string, quote: string, read: ReadFacts) => boolean;

/** Ignores spaces, letter size, Indic digit variants, and the many printed forms of quotation marks and dashes. */
const asciiDigits = (text: string) =>
  text
    .replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[\u0C66-\u0C6F]/g, (d) => String(d.charCodeAt(0) - 0x0c66));
const compact = (text: string) => asciiDigits(text).toLowerCase().replace(/\s/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u2010-\u2015]/g, "-");
const listOf = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

const oneOf = (...values: string[]): Check => (v) => values.includes(v);
const yesNo = oneOf("yes", "no");
/** Short and plain, so text from the papers cannot pose as instructions to the proof model. */
const clauseNumber: Check = (v, q) => /^[\w .()/-]{1,25}$/.test(v) && /\d/.test(v) && compact(q).includes(compact(v));
const isInside = (quote: string, clause: ReadFact) =>
  clause.status === "found" && compact(clause.quote ?? "").includes(compact(quote));
const months: Check = (v, q) => {
  if (!/^[1-9]\d{0,2}$/.test(v)) return false;
  const norm = asciiDigits(q).replace(/[\u2010-\u2015]/g, "-");
  return (
    new RegExp(`\\b${v}\\)?[\\s-]*(?:(?:consecutive|continuous|calendar|completed)\\s+)?months?\\b`, "i").test(norm) ||
    new RegExp(`(?<!\\d)${v}[\\s-]*(?:महीने|महीनों|माह|నెలలు|నెలల)(?![\\p{L}\\p{M}\\d])`, "u").test(norm)
  );
};
const dates: Check = (v, q) => {
  const inQuote = datesInText(q);
  return v.split(",").every((date) => isIsoDate(date) && inQuote.includes(date));
};
const oneDate: Check = (v, q, read) => isIsoDate(v) && dates(v, q, read);
const rupees: Check = (v, q) => Boolean(toPaise(v)) && numbersInText(q).includes(String(Number(v)));
const percent: Check = (v, q) => {
  const number = String(Number(v.replace("%", ""))).replace(".", "\\.");
  return toPercentHundredths(v) !== null && new RegExp(`(?<![\\d.])${number}(\\.0+)?\\s*(%|per\\s?cent)`, "i").test(q);
};
const wordsFromQuote: Check = (v, q) => listOf(v).length > 0 && listOf(v).every((item) => compact(q).includes(compact(item)));

/** Checks in plain code that the value has the right form and really appears in the quote. */
export const VALUE_IS_IN_QUOTE: Record<FactName, Check> = {
  insurerReason: oneOf("waiting_period", "other"),
  insurerClause: clauseNumber,
  policyClause: clauseNumber,
  clauseKind: oneOf("listed_condition", "pre_existing", "initial", "other"),
  // Another clause may name a different wait, so the words must come from the clause the insurer cited.
  requiredMonths: (v, q, read) => months(v, q, read) && isInside(q, read.policyClause),
  policyStart: oneDate,
  continuousCover: yesNo,
  renewalDates: dates,
  admissionDate: oneDate,
  conditionCovered: yesNo,
  accidentException: (v, q, read) =>
    yesNo(v, q, read) && isInside(q, read.policyClause) && (v === "yes") === /accident/i.test(read.policyClause.quote ?? ""),
  accidentStatus: yesNo,
  lookBackMonths: months,
  firstDiagnosis: oneDate,
  sumInsured: rupees,
  roomClause: clauseNumber,
  roomLimit: (v, q, read) => isInside(q, read.roomClause) && (v === "other" || percent(v, q, read) || rupees(v, q, read)),
  deductionClause: clauseNumber,
  reducedCharges: wordsFromQuote,
  exemptCharges: wordsFromQuote,
  coPayment: (v, q, read) => (v === "0%" ? /\b(none|nil|no|0)\b/i.test(q) : percent(v, q, read)),
  roomRent: rupees,
  stayDays: (v, q) => {
    if (!/^[1-9]\d{0,2}$/.test(v)) return false;
    const norm = asciiDigits(q);
    return (
      new RegExp(`\\b0*${v}\\s*(days?|nights?)\\b|\\b(days?|nights?)\\s*[:=]\\s*0*${v}\\b(?![.,]\\d)`, "i").test(norm) ||
      new RegExp(`(?<!\\d)0*${v}\\s*(?:दिन|दिनों|रात|రోజులు|రోజుల|రాత్రులు)(?![\\p{L}\\p{M}\\d])`, "u").test(norm)
    );
  },
  billTotal: rupees,
  otherRoomRent: rupees,
};

/** Catches a line filed under the wrong kind when the policy's own word is printed in it. */
function kindFitsLabel(line: { label: string; kind: BillLine["kind"] }, read: ReadFacts): boolean {
  const names = (fact: ReadFact) => (fact.status === "found" ? listOf(fact.value ?? "") : []);
  const mentions = (items: string[]) => items.some((item) => compact(line.label).includes(compact(item).replace(/s$/, "")));
  if (line.kind === "reduced") return !mentions(names(read.exemptCharges));
  if (line.kind === "not_reduced") return !mentions(names(read.reducedCharges));
  return true;
}

/** The amount and the printed name of the charge must both be in the quoted line. */
export const billLineCheck =
  (line: ReadLine): Check =>
  (value, quote, read) =>
    line.label.length <= MAX_VALUE_LENGTH && rupees(value, quote, read) && compact(quote).includes(compact(line.label)) && kindFitsLabel(line, read);

export const isShortEnough = (value: string, quote: string) => value.length <= MAX_VALUE_LENGTH && quote.length <= MAX_QUOTE_LENGTH;
