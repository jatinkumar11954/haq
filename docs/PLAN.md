# Haq: build plan

Status: approved with nine changes, all included below. This file holds the requirements. For progress and next tasks, see [HANDOFF.md](HANDOFF.md). Docs and samples checked 26 December 2026.

## 1. Goal

A worried family member photographs a rejection letter, policy and hospital papers. Haq says in simple language whether the rejection looks right, shows the proof, answers questions, and drafts a reply that the family sends themselves.

## 2. Inputs reviewed

`Haq Insurance said no. Haq fights back.pdf` is a 3-page pitch deck, not a sample case. What it adds to the brief:

- Look: cream background, navy text, green for good news, red for rejection.
- Example: policy started 10 March 2023, admitted 4 October 2026, 24-month wait. That is 42 completed months, so the wait is over. This becomes a unit test.
- Demo: one wrong rejection, one valid rejection, one Hindi voice question.
- Made-up papers only in the demo.

Two places where the deck differs from the brief. The brief wins:

- The deck lists Cloud Storage. Haq will not use it, because uploads must never be stored.
- The deck's spoken line says "we can send a reply". Haq never sends, so it will say "you can send a reply".

The four sample PDFs and `Expected_results.json` are in `samples/` and all were read. Hand calculations match the expected results:

| Case | Papers | Expected | Hand check |
|---|---|---|---|
| 1 | Letter, policy, hospital | `LOOKS_WRONG` | 10 Mar 2023 to 4 Oct 2026 = 42 months, 24 needed |
| 2 | Letter, policy, hospital | `LOOKS_VALID` | 15 Jan 2026 to 12 Nov 2026 = 9 months, wait ends 15 Jan 2028 |
| 3 | Letter, policy, hospital | `NEED_MORE_PAPERS` | 1 Jul 2024 to 20 Aug 2026 = 25 months, 36 needed, but no page proves a pre-existing disease |
| 4 | Policy, estimate, **no letter** | `COST_WARNING` | Family share Rs 84,000 |

`samples/photos/` also has photos of each page and one blurry letter.

## 3. Requirements

### Screens

1. **Home:** one sentence, language choice (English, Hindi, Telugu), "Check my claim", "Try a sample".
2. **Add papers:** camera or upload (JPG, PNG, PDF), preview, retake, blackout tool, consent notice.
3. **Result:** verdict, 2-3 sentences, insurer's reason beside the policy clause, page number and proof.
4. **Ask Haq:** text box always available, voice button as an extra.
5. **Reply:** editable letter, copy, download. No send function.

"Delete now" is available on every screen that holds claim data.

### Verdicts and key facts

`NEED_MORE_PAPERS` is the default. Another verdict is given only when **every** key fact in its row is proven.

| Verdict | Key facts that must all be proven | Rule |
|---|---|---|
| `LOOKS_WRONG` | Insurer's reason and clause number; matching policy clause and its months; first policy start date; admission date; continuous cover | Completed months reach the required months |
| `LOOKS_VALID` | All of the above; condition is covered by the clause; each exception in that clause, such as accident status; for a pre-existing disease clause, a dated diagnosis or treatment inside the policy's look-back window | Months are not complete and no exception applies |
| `COST_WARNING` | Sum insured or stated room limit; room-rent clause; room rent per day; days; every bill line and the total; for a proportionate deduction, the clause and the charges it names | The room or bill costs the family money. If the room is within the limit and nothing else is owed, the same verdict says so in green |
| `NEED_MORE_PAPERS` | None | Any key fact above fails, or the case is one Haq cannot check |

Which exceptions are key depends on the clause. In the samples, accident status matters for 4.2(b) but not for 4.2(a), which has no accident exception.

If a proven accident exception applies, the waiting-period reason fails, so the result is `LOOKS_WRONG`.

Extra safety rules, added after the security review:

- Without renewal dates, only an admission in the first policy year needs no proof of renewal.
- If the letter gives any second reason, the result is `NEED_MORE_PAPERS`, because Haq has checked only one.
- The waiting period and accident rule must be quoted from inside the clause the insurer cited.
- For a pre-existing disease, the proven first diagnosis or treatment must fall inside the look-back window. Any other date is treated as conflicting.
- A co-payment, a limit with several parts, or a bill line that mixes reduced and other charges cannot be worked out yet, so the result is `NEED_MORE_PAPERS`.
- An amount above the sum insured is added to the family's share.

### Failed facts

Failed facts are never silently dropped. Each keeps its name and one reason: `MISSING`, `UNREADABLE`, `CONFLICTING`, `NOT_PROVEN`, `BLACKED_OUT`, `NOT_SUPPORTED` or `UNCLEAR_SPLIT`. The result screen lists each one in simple words with the paper needed, for example "We could not read the admission date. Please add the hospital admission note."

### Claims without a rejection letter

A policy and a hospital estimate are enough for a cost check. Haq does not ask for a letter, and does not say the claim will be approved. The result shows the policy limit, hospital charge, calculation and family's estimated share. Case 4:

- Limit: 1% of Rs 5,00,000 = Rs 5,000 per day. Room chosen: Rs 8,000 per day.
- Room difference: Rs 3,000 x 3 days = Rs 9,000.
- Payable ratio: 5,000 / 8,000 = 62.5%.
- Named charges: surgeon and anaesthetist 1,20,000 + theatre 50,000 + nursing and consultation 30,000 = Rs 2,00,000. Family pays 37.5% = Rs 75,000.
- Medicines, implant and tests, Rs 60,000: not reduced.
- **Family share: Rs 84,000. Insurer estimate: Rs 2,00,000. Total: Rs 2,84,000.**

Only charges the policy names are reduced. If a bill line mixes named and unnamed charges, or lines do not add up to the total, the result is `NEED_MORE_PAPERS`.

### Reply rules

| Verdict | Text produced |
|---|---|
| `LOOKS_WRONG` | Letter asking the insurer to review the decision |
| `NEED_MORE_PAPERS` | Letter asking only for the missing documents. It is a fixed letter without AI, so it can never argue the claim. No letter if the family only needs to retake a page, or if papers cannot help |
| `LOOKS_VALID` | Explanation for the family. No challenge letter |
| `COST_WARNING` | Explanation for the family. No challenge letter |

## 4. User flow

1. Choose language, then add papers.
2. PDF pages are turned into images on the phone. The user blacks out private details, which changes the pixels. If a blackout hides a date, clause or amount Haq needs, Haq names the page and asks the user to retake it without that blackout.
3. Read the consent notice and agree. Only then does anything upload.
4. See progress, then the result and proof.
5. Ask questions, or open the reply or explanation allowed by the reply rules.
6. Press "Delete now" or close the page. The claim is gone.

## 5. Architecture

One Next.js TypeScript app in one Cloud Run container.

| Part | Job |
|---|---|
| Browser | Page images, blackout, claim held in memory, highlights |
| `POST /api/analyze` | Validate files, extract facts, check proof, decide verdict |
| `POST /api/ask` | Answer text questions from verified findings only |
| `POST /api/reply` | Draft the letter from verified findings only |
| `POST /api/live-token` | Create a short-lived voice token |
| `POST /api/learn` | Save three opt-in fields |
| `GET /api/health` | Health check, no secrets |
| `src/config/models.ts` | The only place model names appear |
| `src/lib/rules/` | Pure TypeScript for dates, money and verdicts |

### Models

All three names exist in Google's current docs.

| Model | Used for | API |
|---|---|---|
| `gemini-3.5-flash-lite` (first choice was `gemini-helium`, too slow in the first real test) | Extraction, answers, reply | Interactions API, JSON Schema output |
| `gemini-decision-2` | Is each claim supported by its quote and page image? | Decisions API only |
| `gemini-live-1` | Voice | Live API with ephemeral token |

## 6. Data flow

1. The browser sends blacked-out page images over HTTPS, held in server memory for that request only.
2. `gemini-3.5-flash-lite` returns facts as JSON. Each has a value, document, page and exact quote.
3. The server validates the JSON. A fact with no page or quote is marked failed with a reason.
4. `gemini-decision-2` receives the page images and all proof questions together: one request per claim, split only if a limit is reached. It returns a yes probability per question. One threshold in `src/config/models.ts` decides pass or fail. Below it, the fact is marked `NOT_PROVEN`.
5. TypeScript calculates dates and money, then picks the verdict. AI never picks it.
6. The browser receives findings and holds them in memory only: no localStorage, cookies or URL parameters.
7. Ask and Reply send the facts, never a verdict, back to the stateless server. The server seals the facts when it checks them (HMAC, key derived from the Gemini key) and refuses any that were changed. It then works out the verdict again and refuses any verdict field.
8. Voice audio travels directly between the browser and Google using the short-lived token.

### Calculation rules

- Months are completed calendar months. Admission on the exact anniversary counts as completed. End-of-month and leap-day cases are tested.
- Waiting time runs from the start of continuous cover, not the latest renewal. A break or unclear renewal history gives `NEED_MORE_PAPERS`, unless the policy wording settles it.
- Accident and other exceptions are checked before any verdict.
- Money is held in whole paise. Proportionate deduction applies only if the policy says so.

### Safety of AI writing

AI writes only review letters and answers. Two checks follow, and both must pass:

1. **Plain code:** every number, date and quotation must be in the findings. Laws, courts, official bodies, promises, links, numbers written as words and other scripts' digits are refused. A letter must keep every fact line and blank exactly.
2. **Proof model:** every statement must follow from the findings, and the text must fit its purpose.

A letter that fails is replaced by a fixed safe letter. An answer that fails becomes "I cannot answer that". Code cannot catch every misuse of a correct number in an answer, so tune and test this with real Gemini. These checks are strict, so also measure how many good answers they refuse.

### Sample demo

"Try a sample" shows the four made-up papers with facts saved by hand from them, not saved from a live AI run. The verdict and sums are worked out by the normal rules in the browser. It makes no AI or server calls, and needs only the app and its four small PDFs to load. A label saying "Not live AI" stays in view on every sample screen and heads every copied or downloaded text. Questions are limited to three saved ones. The facts have no seal, so the server would refuse them.

### Time limits

Every wait goes through `src/lib/run-within.ts`. Do not use `AbortSignal.timeout` or `AbortSignal.any`: in Node, memory clean-up can remove them, and then the limit never fires. A test guards this.

### Proof threshold

Google gives no recommended cutoff and advises tuning on labelled data. Start at 0.9, then tune on sample PDFs and photos using both true facts and deliberately wrong ones. Choose a value that rejects every wrong fact, and record the scores in this file. Four made-up cases are a small set, so the threshold needs more examples before public launch.

### Speed

Target: result within 30 seconds of pressing "Check", on a normal connection. Show progress for uploading, reading, checking proof and preparing the result. Stop with a clear message and retry button if a step times out. Retry keeps the pages in memory. Time each of the four samples at least three times and report median and slowest.

### Highlights

Google's document page does not describe text coordinates, so Haq will not ask AI for them. For PDFs containing real text, the browser finds the quote using the PDF's own text positions. For photos and scans, or if the match is not exact and unique, Haq shows the page and quote.

## 7. Privacy and security

- Every Interactions call sets `store: false`. Storage is on by default, with logs kept 55 days by default.
- Use a **paid** Gemini key. On the free tier Google may use content to improve products and humans may review it, and its terms say not to submit personal information.
- No Files API (it keeps files 48 hours), context caching or voice session resumption.
- Google's usage policy page says prompts, context and output are kept for **55 days** for abuse monitoring, and authorised staff may review flagged data. It does not separate free and paid tiers, so Haq assumes 55 days applies. `store: false` is not documented as changing this.
- Consent notice: "Google Gemini processes your papers. Google may keep them for up to 55 days to check for misuse, and its staff may review them. Haq does not store your papers." Haq must never say papers are deleted everywhere, including beside "Delete now".
- Recheck the 55-day figure before each release. The Decisions API docs do not state their own retention or offer a `store` setting.
- App logs contain only route, status, duration and error code.
- Learning is off by default. After opt-in, save only clause category, verdict and language.
- File type is checked by content, not name. Upload total stays below Cloud Run's request limit.
- Limits are in memory per instance and need no stored user data. Per visitor in 10 minutes and per day: checks 10 and 60, letters 10 and 60, questions 30 and 200. For everyone: checking 100 and 1,000, writing 200 and 2,000, in separate budgets. At most 6 checks run at once, 2 per visitor. An IPv6 home counts as one visitor. Many mobile users can share one IPv4 address, so watch for families being refused. Set a Google-side quota and budget alert as well.
- Requests from other websites are refused. A Content-Security-Policy lets the page run only Haq's own scripts and send data only to Haq. Voice will need Google's address added.
- Closing the page or pressing "Delete now" stops the check, so papers are not sent to Google again.
- Never set `GOOGLE_GENAI_DEBUG` in production, because it makes the SDK write logs.
- Paper text is passed as data with fixed instructions. The main protection against hidden instructions is that code, not AI, decides the verdict.

## 8. Risks

| Risk | Plan |
|---|---|
| Google terms say the API is for professional or business use, not consumer use, and not for medical advice | Owner should review before a public launch. Haq explains policy wording only |
| `gemini-decision-2` is described as Preview in Google Cloud docs | One adapter file. If it fails, return a clear error, never an unchecked verdict |
| AI misreads a photo | Proof check, plus user can see the page and quote |
| Browser could alter the voice setup | Lock model and system instructions in the token. Google's reference says that with an empty field mask, setup sent by the browser is ignored. Test live by trying to change both from the browser. If either changes, voice stays off |
| Hindi or Telugu wording is wrong | Fixed text for verdicts, reviewed by a fluent speaker |
| Wrong Google Cloud project | See section 10 |

## 9. Acceptance checks

Ticked items pass with the local stand-in for Gemini. Open items still need real Gemini, a deployment, a real phone, voice or more work.

- [ ] Deployed app completes the full flow on a real phone
- [ ] All four samples match expected verdicts and key numbers, live and end to end
- [x] `Expected_results.json` is imported only by tests and excluded from the container
- [x] Unit tests cover the day before, day of and day after a waiting period ends, plus month ends and leap days
- [x] A failed renewal gap, accident status, admission date and policy start date are each tested. Each gives `NEED_MORE_PAPERS`, a reason and the paper needed
- [x] Case 4 works with no letter and gives Rs 84,000, split as Rs 9,000 and Rs 75,000
- [x] Only charges named in the policy are reduced
- [x] Each verdict produces only its allowed reply type
- [x] A forged verdict sent to `/api/ask` or `/api/reply` has no effect
- [x] A fact just below the proof threshold is treated as unproven
- [ ] A blackout over a needed fact asks for that page to be retaken
- [ ] The browser cannot change the voice model or instructions, otherwise voice is off
- [ ] Measured result time is within 30 seconds, with progress and retry
- [x] Room-rent tests cover below, at and above the limit
- [ ] Tests cover phone photo, blurry page, missing page, AI timeout, denied microphone and hidden instructions (hidden instructions and a blurry page are done on real Gemini)
- [x] Every shown claim has a page and quote
- [x] Blacked-out pixels and any PDF text beneath them never leave the device
- [x] No claim data in disk, database, logs or browser storage
- [x] API key absent from browser code and responses
- [x] Text flow works with voice disabled
- [ ] Keyboard, contrast and large-text checks pass
- [x] Sample demo is always labelled as not live AI

## 10. Work order and what is needed

| Step | Work | Status |
|---|---|---|
| 1 | Plan | Done |
| 2 | Basic app, health check, tests | Done locally. Container untested, not deployed |
| 3 | Case 1: upload, extraction, verdict, proof | Done with the stand-in. Needs a real Gemini run |
| 4 | All four cases | Done with the stand-in. Needs a real Gemini run |
| 5 | Reply, text questions, voice | Reply and questions done. Voice not built |
| 6 | Privacy, accessibility, tests, errors | Privacy and errors done. Accessibility and learning records partly open |
| 7 | README and demo script | Done |

After each step: lint, type check, tests, production build, commit, and a plain report.

Deployment notes:

- `gcloud` currently points to `app-911-ut-bo54`, which must not be used for Haq. Every deploy command will name its project explicitly.
- Deploy with `--memory 1Gi --concurrency 20 --max-instances 2`, which fits the limits in section 7.
- Suggested region: `asia-south1` (Mumbai). This sets where the app runs, not where Gemini processes papers.
- The Docker command is installed. A running container engine is needed to test the container locally.
- Cloud Run, Secret Manager, Firestore and Gemini can cost money. Each will be confirmed before creation.
