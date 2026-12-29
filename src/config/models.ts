/** The only place model names, proof threshold and AI time limits are set. */
export const MODELS = {
  /** Reads papers, drafts letters and answers questions. The first choice, "gemini-helium", took 39 to 54 seconds on 28 December 2026. */
  read: "gemini-3.5-flash-lite",
  proof: "gemini-decision-2",
} as const;

/** Starting value. Must be tuned on the samples with a live key (see docs/PLAN.md). */
export const PROOF_THRESHOLD = 0.9;

/** Together these stay under the 30-second target, leaving time for upload. */
export const READ_TIMEOUT_MS = 18_000;
export const PROOF_TIMEOUT_MS = 8_000;
export const WRITE_TIMEOUT_MS = 12_000;
/** A refused answer is tried once more only if the first try was this quick. */
export const SECOND_TRY_WITHIN_MS = 6_000;
/** How long to wait before asking Gemini again when it says it is busy. */
export const BUSY_PAUSE_MS = 700;
