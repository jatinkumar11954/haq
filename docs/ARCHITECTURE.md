# Haq: architecture and flows

Haq separates **AI reading & quote verification** from **deterministic TypeScript judgement** across three zones: the family's device, Haq's server and Google Gemini. AI never chooses the verdict. Haq does not store papers. Google may keep them for up to 55 days to check for misuse.

## 0. Google Cloud & Gemini Reference Architecture

![Haq on Google Cloud and Gemini. Papers go from the phone, with private details covered, to Cloud Run. Gemini 3.5 Flash-Lite copies facts, code matches quotes, Decision 2 checks each fact, tested rules give the verdict, and the answer returns with proof.](diagrams/haq-google-cloud.png)

Edit it in draw.io: [haq-google-cloud.drawio](diagrams/haq-google-cloud.drawio). It shows only services that Haq uses.

### Technology used

Versions are the ones installed on 29 December 2026. `package.json` has the allowed ranges.

| Part | Technology | Used for |
|---|---|---|
| Front end | Next.js 16.5.3, React 19.3.1, TypeScript 6.0.3 | Family screens and hospital desk |
| Front end | CSS Modules | Styles, with colours from `src/config/theme.ts` |
| Front end | PDF.js (`pdfjs-dist`) 6.5.438 and Canvas | Turn PDFs into pictures and paint over private details, on the device |
| Front end | Web Speech API | Read aloud, with the device's own voice |
| Back end | Node.js 24, Next.js 16.5.3 API routes, TypeScript 6.0.3 | `/api/analyze`, `/api/reply`, `/api/ask`, `/api/health` |
| Back end | Google Gen AI SDK (`@google/genai`) 3.12.0 | Calls to Gemini |
| Back end | Zod 4.6.7 | Check every request and AI reply |
| Back end | Node.js `crypto`, HMAC-SHA256 | Seal proven facts, so nobody can change them |
| AI | Gemini 3.5 Flash-Lite, Interactions API | Read papers, write letters and answers |
| AI | Gemini Decision 2, Decisions API | Check facts, letters and answers |
| Google Cloud | Cloud Run, Secret Manager, IAM, Cloud Build, Artifact Registry | Run, protect and build Haq, in a `node:24-slim` container |
| Tests | Vitest 5.1.2, ESLint 9.39.5 | 488 automated tests and code checks |

The same flow in eight plain steps:

![How Haq works in eight steps. The family adds papers and covers private details. The server checks the request. Gemini reads, code matches quotes, a second Gemini model proves each fact, and tested rules give the verdict.](diagrams/haq-how-it-works-v3.png)

## 1. Detailed Component Architecture

![Page images go from the family's phone to one stateless server, which asks Gemini to read and prove facts. Tested code decides the verdict.](diagrams/1-architecture.png)

## 2. Family & Hospital TPA Desk Flow

![The family or hospital TPA coordinator adds papers, hides private details on-device, and agrees. Haq gives one of four verdicts, each with its own next step.](diagrams/2-user-flow.png)

## 3. How a Verdict Is Decided

AI reads. Code decides. If any key fact fails either code verification or `gemini-decision-2` calibrated proof scoring (`≥ 0.90`), the answer defaults safely to `NEED_MORE_PAPERS`.

![Each fact must pass a code check and an AI proof check before the rules may use it.](diagrams/3-verdict.png)

## 4. Stateless Request Lifecycle (Zero Database)

![The browser sends redacted page images once. Follow-up letter and Q&A requests send only HMAC-SHA256-sealed facts.](diagrams/4-one-check.png)

## Where Each Part Lives

| Part | Code |
|---|---|
| Family screens, floating Ask Haq helper & tab RAM state | `src/components/`, mainly `useClaim.ts`, `ChatHelperDrawer.tsx`, `ReadAloud.tsx` |
| Hospital TPA & Billing Desk + live simulators | `src/app/hospital/page.tsx`, `src/components/hospital/`, `src/lib/hospital-desk.ts`, `src/lib/hospital-tools.ts` |
| On-device PDF rasterisation, Auto-PII detector, blackout & highlights | `src/lib/client/pages.ts`, `src/lib/client/pii-detect.ts`, `src/lib/client/highlight.ts`, `src/components/Blackout.tsx` |
| Deterministic dates (EN/HI/TE), whole-paise money, verdict & reply rules | `src/lib/rules/` |
| Gemini reading (`gemini-3.5-flash-lite`), proof (`gemini-decision-2`), writing gate, rate/spend limits & HMAC seal | `src/lib/server/` |
| Single source of truth for model names, proof threshold & timeouts | `src/config/models.ts` |
| Design tokens & WCAG AA accessible palette | `src/config/theme.ts` |
| Saved sample walkthroughs (clearly marked *Not live AI*) | `src/lib/demo/` |
