import { FACT_NAMES, type BillLine, type Fact, type FactName, type Facts } from "@/lib/facts";

export const proven = (value: string): Fact => ({ state: "PROVEN", value, page: 2, quote: value });

export const failed = (state: Exclude<Fact["state"], "PROVEN">): Fact => ({ state, value: null, page: null, quote: null });

/** All facts missing except the ones given. */
function factsFrom(values: Partial<Record<FactName, string>>, changes: Partial<Facts>, billLines: BillLine[] = []): Facts {
  const single = Object.fromEntries(
    FACT_NAMES.map((name) => [name, values[name] ? proven(values[name]) : failed("MISSING")]),
  ) as Record<FactName, Fact>;
  return { ...single, billLines, ...changes };
}

/** Proven facts typed from the Case 1 paper itself, not from Expected_results.json. */
export function case1Facts(changes: Partial<Facts> = {}): Facts {
  return factsFrom({
    insurerReason: "waiting_period",
    insurerClause: "4.2(b)",
    policyClause: "4.2(b)",
    clauseKind: "listed_condition",
    requiredMonths: "24",
    policyStart: "2023-03-10",
    continuousCover: "yes",
    renewalDates: "2024-03-10,2025-03-10,2026-03-10",
    admissionDate: "2026-10-04",
    conditionCovered: "yes",
    accidentException: "yes",
    accidentStatus: "no",
  }, changes);
}

export const billLine = (kind: BillLine["kind"], value: string, state: Fact["state"] = "PROVEN"): BillLine => ({
  ...proven(value),
  state,
  label: kind,
  kind,
});

/** Proven facts typed from the Case 4 paper itself. */
export function case4Facts(changes: Partial<Facts> = {}): Facts {
  const lines = [billLine("room", "24000"), billLine("reduced", "120000"), billLine("reduced", "50000"), billLine("reduced", "30000"), billLine("not_reduced", "60000")];
  return factsFrom({
    sumInsured: "500000",
    roomClause: "5.1",
    roomLimit: "1%",
    deductionClause: "5.3",
    reducedCharges: "surgeon, anaesthetist, operation theatre, nursing, consultation",
    exemptCharges: "Medicines, implants, diagnostic tests",
    coPayment: "0%",
    roomRent: "8000",
    stayDays: "3",
    billTotal: "284000",
    otherRoomRent: "5000",
  }, changes, lines);
}
