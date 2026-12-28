---
name: test-real-gemini
description: Tests Haq's reading accuracy, proof scores and speed against the real, paid Gemini API. Use when the owner says the key is ready, or before any claim about accuracy or speed.
---

# Test Haq with real Gemini

This costs a little money. Ask the owner first, and check that they have added a **paid** key to `.env.local`. Never open or print that file. If the key is missing, the test stops with `NOT_CONFIGURED`.

1. Run `npm run test:live:case1`. Stop and investigate if it fails.
2. Run `npm run test:live` for all four cases. Each runs three times and prints its seconds.
3. Record the date, results, median and slowest time in `docs/HANDOFF.md`.

If a case fails, find which fact failed and why. Improve the reading instructions in `src/lib/server/read-papers.ts` or the checks in `src/lib/server/fact-checks.ts`. Never loosen a check only to make a sample pass, and never use the expected results to produce an answer.

Tune `PROOF_THRESHOLD` in `src/config/models.ts` with true facts and deliberately wrong ones. Choose a value that rejects every wrong fact. Record the scores.

A confident wrong verdict is the worst result. Asking for more papers is safer.
