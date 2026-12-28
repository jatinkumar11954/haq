import { COST_FACTS, WAITING_FACTS, type Checked, type FactName, type Failure } from "./facts";

export type ProofSummary = {
  /** Number of facts relevant to this check (proven + failed, deduplicated). */
  checked: number;
  /** Number of relevant facts that passed both proof checks. */
  proven: number;
  /** Relevant facts that failed, with their failure details. */
  failed: Failure[];
};

/**
 * Counts only the facts that matter for this check, so the Proof Meter stays honest
 * and names every failed fact instead of hiding gaps behind irrelevant fields.
 */
export function summarizeProof({ decision, facts }: Checked): ProofSummary {
  const relevantList: readonly FactName[] = decision.check === "ROOM_RENT" ? COST_FACTS : WAITING_FACTS;
  const failedByFact = new Map<Failure["fact"], Failure>();
  for (const failure of decision.failures) {
    if (!failedByFact.has(failure.fact)) failedByFact.set(failure.fact, failure);
  }

  let proven = 0;
  for (const name of relevantList) {
    if (facts[name].state === "PROVEN" && !failedByFact.has(name)) {
      proven += 1;
    }
  }

  // For room-rent checks, count itemised bill lines as one key fact when present and proven.
  if (decision.check === "ROOM_RENT" && !failedByFact.has("billLines")) {
    const allLinesProven = facts.billLines.length > 0 && facts.billLines.every((line) => line.state === "PROVEN");
    if (allLinesProven) proven += 1;
  }

  const failed = [...failedByFact.values()];
  return {
    checked: proven + failed.length,
    proven,
    failed,
  };
}
