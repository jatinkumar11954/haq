# Developer guide

Read this before changing code. Pictures are in [ARCHITECTURE.md](ARCHITECTURE.md), and requirements are in [PLAN.md](PLAN.md).

## The idea in one paragraph

`gemini-3.5-flash-lite` copies facts from page images, each with a page and an exact quote. Plain code checks that the value is really in the quote. `gemini-decision-2` scores every quote in one request. Facts that pass are PROVEN, and the rest keep a reason for failing. TypeScript rules then decide the verdict. The server signs the facts, sends them to the browser and forgets them.

## Map of the code

| Path | What it does |
|---|---|
| `src/app/api/*/route.ts` | Thin routes. The work is in `src/lib/server` |
| `src/proxy.ts` | Content-Security-Policy with a new code for each page view |
| `src/components/useClaim.ts` | The whole claim in browser memory, every step, and "Delete now" |
| `src/components/*.tsx` | One file for each screen or part of a screen |
| `src/lib/facts.ts` | Shared types: facts, failures, verdicts, error codes |
| `src/lib/rules/` | `verdict.ts` picks `waiting-period.ts` or `room-rent.ts`. `reply.ts` picks the reply type |
| `src/lib/server/read-papers.ts` | What AI is asked to read |
| `src/lib/server/tidy-value.ts` | Writes a read value in one standard form, such as `8000` for `Rs. 8,000` |
| `src/lib/server/fact-checks.ts` | Is the value really in its quote? |
| `src/lib/server/fact-claims.ts` | What the proof model must confirm |
| `src/lib/fixed-answers.ts` | Answers the three suggested questions without AI |
| `src/lib/server/prove-facts.ts` | Joins both checks |
| `src/lib/server/seal.ts` | Signs facts and refuses changed ones |
| `src/lib/server/write-letter.ts`, `answer-question.ts` | AI writing |
| `src/lib/server/text-check.ts`, `banned-words.ts` | Safety checks on AI writing |
| `src/lib/letters.ts` | Fixed safe letters |
| `src/lib/findings.ts` | The only information AI may write from |
| `src/lib/server/request-guard.ts`, `rate-limit.ts`, `busy.ts` | Protection against misuse |
| `src/lib/client/` | Page images, highlights and calls to the server |
| `src/lib/demo/` | Saved sample facts and replies |
| `src/lib/text/` | All wording: `en.ts`, `hi.ts`, `te.ts` |
| `src/config/` | Models, limits, theme, fonts |

## Server routes

All answers use `Cache-Control: no-store`. An error is `{"type":"error","code":"..."}` with a code from `src/lib/facts.ts`. It never holds details.

| Route | Accepts | Returns |
|---|---|---|
| `GET /api/health` | Nothing | `{"status":"ok"}` |
| `POST /api/analyze` | Form: `consent=yes`, up to 12 JPEG `page` files, `blackedOut` page numbers | One JSON message per line: progress, then the result or an error |
| `POST /api/reply` | JSON: `facts`, `seal` | `letter` and `writtenBy` (AI or TEMPLATE) |
| `POST /api/ask` | JSON: `facts`, `seal`, `question`, `language` | `answer`, or null if the papers do not hold it |

## Common changes

**Add a fact.** Add its name in `facts.ts`. TypeScript then points to every place that needs it: what to read, the code check, the proof claim, the papers to ask for, and the name in three languages. Add it to the saved samples if it appears in them.

**Add a rejection reason.** Write a new file in `src/lib/rules`, with a test for each key fact that fails. Choose it in `verdict.ts`. Extend the `insurerReason` values. Add the wording and the reply type. A letter with two reasons must still give `NEED_MORE_PAPERS` unless both can be checked.

**Change wording.** Edit all three files in `src/lib/text`. A fluent speaker must check Hindi and Telugu.

**Change colours or fonts.** Edit `src/config/theme.ts` or `fonts.ts`. Tests check contrast and refuse raw colours in CSS. Run `npm run dev` and open `/design` for a preview. That page does not exist in production.

**Change a Gemini call.** Read the current official docs first. Keep `store: false`, a time limit through `callWithLimit`, and no automatic retries.

## Tests

| Command | Uses |
|---|---|
| `npm test` | Everything without real AI. A local server plays Gemini, and the real SDK talks to it |
| `npm run test:real` | Every AI feature once with real Gemini, with a report page in `test-report/`. Add `-- --stand-in` to try the program without a key |
| `npm run test:tricks` | Papers with hidden instructions, on real Gemini. Run it after changing `read-papers.ts`, `prove-facts.ts` or `fact-claims.ts` |
| `npm run test:proof` | Real proof scores for true facts and for deliberately false ones. Use it before changing `PROOF_THRESHOLD` or `fact-claims.ts` |
| `npm run test:live:case1`, `npm run test:live` | Real Gemini. Needs a paid key and costs a little |
| `npm run stand-in -- 3` with `npm run dev:stand-in` | The app in a browser with the pretend Gemini, here for case 3 |

`tests/expected.ts` is the only code that reads `Expected_results.json`, apart from the live test for case 1.

## Traps already found

- **Time limits:** `AbortSignal.timeout` and `AbortSignal.any` can stop working when Node cleans up memory. Use `runWithin`.
- **Old policies:** a first-year schedule does not prove later renewals. Without renewal dates, ask for them.
- **PDF drawing:** use `intent: "print"`, or drawing stops when the user switches apps.
- **Phones on plain http:** adding papers fails, because the browser allows some functions only on `https` or `localhost`.
- **Highlights:** Google's docs describe no text positions. Highlights use the PDF's own text. Photos show the page and quote instead.
- **Blackout canvas:** never give it a border. The boxes would land in the wrong place.
- **`GOOGLE_GENAI_DEBUG`:** never set it in production. It writes logs.
