import { readFileSync } from "node:fs";
import type { Checked, Paper } from "@/lib/facts";

type Expected = Record<string, unknown> & { file: string; missing_papers?: string[]; family_breakdown?: Record<string, number> };

/** Only tests may read this file. */
const RESULTS: Expected[] = JSON.parse(readFileSync("samples/Expected_results.json", "utf8"));

const PAPER_NAMES: Partial<Record<Paper, string>> = {
  INSURER_RECORD: "Earlier consultation record the insurer relied on",
  FIRST_DIAGNOSIS_RECORD: "First diagnosis or prescription record",
  PROPOSAL_FORM: "Proposal form with health declarations",
};

/** Every verdict and number that Expected_results.json gives for this file, beside what Haq returned. */
export function compareSample(file: string, { decision, facts }: Checked) {
  const expected = RESULTS.find((result) => result.file === file)!;
  const { cost } = decision;
  const rupees = (paise: number | undefined) => (paise === undefined ? undefined : paise / 100);
  const actual: Record<string, unknown> = {
    verdict: decision.verdict,
    insurer_clause: facts.insurerClause.value,
    policy_start: facts.policyStart.value,
    admission: facts.admissionDate.value,
    completed_months: decision.completedMonths,
    required_months: decision.requiredMonths,
    waiting_period_ends: decision.waitEnds,
    missing_papers: decision.failures.flatMap(({ papers }) => papers.map((paper) => PAPER_NAMES[paper])),
    clauses: [facts.roomClause.value, facts.deductionClause.value],
    room_limit_per_day: rupees(cost?.limitPerDay),
    room_selected_per_day: rupees(cost?.rentPerDay),
    payable_ratio: cost && cost.limitPerDay / cost.rentPerDay,
    total_bill: rupees(cost?.share?.total),
    insurer_estimate: rupees(cost?.share?.insurer),
    family_estimate: rupees(cost?.share?.family),
    family_breakdown: { room_difference: rupees(cost?.share?.roomDifference), associated_charges: rupees(cost?.share?.reducedDifference) },
  };
  // These are notes for people, not values the app returns.
  const notes = ["file", "proof", "next_step", "why"];
  return Object.keys(expected)
    .filter((key) => !notes.includes(key))
    .map((key) => ({ key, expected: expected[key], actual: actual[key] }));
}
