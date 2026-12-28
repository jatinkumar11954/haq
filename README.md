# Haq

Haq (*meaning "right"*) is a mobile-first, zero-storage web app that helps **Indian families** and **hospital TPA & billing desks** verify health insurance claim rejections and pre-admission room-rent costs in **English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`)**.

**AI reads and verifies the papers. Tested TypeScript decides the dates, rupees, and verdict.** On-device pixel blackout strips patient names, phone numbers, and IDs *before upload* so only non-PII policy & bill context leaves the phone. Haq never sends anything automatically and stores zero claim data.

![Haq Google Cloud & Gemini Reference Architecture](docs/diagrams/haq-gcp-architecture.png)

## 30-Second Judge Verification Guide

1. **Family Claim Checker (`/`):** Try the 4 saved walkthroughs (*Wrongful denial*, *Honest valid denial*, *Missing papers*, *Pre-admission ₹84,000 room-rent trap*) in **English, हिन्दी, or తెలుగు** — or click **Check my claim** → **Load test PDF** to test on-device pixel blackout and run **real live Gemini API** (`gemini-3.5-flash-lite` + `gemini-decision-2`) in ~5 seconds with a Live Verification Receipt.
2. **Hospital TPA & Billing Desk (`/hospital`):** Explore all 4 hospital shift workflows, automatic **Hospital MRD vs. Insurer** missing-paper split, one-click **"Load case into calculators"** for live room-rent and leap-year-safe waiting-period simulations, and **Clear desk now** in-memory RAM wipe.
3. **Health & Security Check (`/api/health`):** Returns `200 OK` with `Cache-Control: no-store` and per-request CSP nonces.

## Why Haq (Not Generic ChatGPT or Gemini Chat)?

| Dimension | Generic ChatGPT / Gemini Chat | Haq |
|---|---|---|
| **PII & Medical Privacy** | Raw bills with names, phones & IDs uploaded into logged chat history | **On-device pixel blackout** removes PII first — only context leaves your phone; zero login, zero DB, `store: false`, `pagehide` RAM wipe |
| **Date & Rupee Math** | LLM arithmetic miscounts leap days, renewal continuity, or proportionate shares | **Unit-tested TypeScript** (`BigInt` whole-paise math & calendar rules) decides — AI never decides |
| **Hallucination Proof Gate** | Confident summaries even when inventing clauses | Plain-code quote checks + **`gemini-decision-2` calibrated proof gate (`≥ 0.90`)** + yellow PDF page highlights |
| **Honest Refusal & Security** | Drafts weak appeals on valid denials; vulnerable to scan prompt injection | **Refuses dispute letters when insurer is right**; **13/13 adversarial prompt-injection runs passed** |

## What Works Today & Empirical Proof

| Area | Verified Status |
|---|---|
| **Family Claim Checker (`/`)** | Full upload, on-device pixel blackout, 1-click made-up test PDFs for live Gemini, Proof Meter, yellow PDF highlights, editable letters, grounded Q&A, Patient Rights Awareness, & Why Haq guide |
| **Hospital TPA & Billing Desk (`/hospital`)** | In-memory shift queue (4 demo cases + live patient upload), Hospital MRD vs. Insurer split, live Room-Rent & Waiting-Period calculators with case sync, live `/api/health` check, instant RAM wipe |
| **Gemini Proof Separation (Live Benchmark)** | **52 true facts scored `≥ 0.910`** vs. **21 deliberately false facts scored `≤ 0.082`** (`0.828` clean separation around `0.90` cutoff) in 4–7s per claim ([details](docs/HANDOFF.md#results-with-real-gemini)) |
| **Adversarial Prompt-Injection Defense** | **13 / 13 live runs** returned the exact right verdict across 7 printed attack papers (hidden Hindi instructions, fake system prompts, faint dates) |
| **Automated Test & Security Suite** | **461 / 461 tests passing** across 17 test files (`lint`, `typecheck`, `test`, `build`), including 123 WCAG AA / token checks and 14 zero-storage CI security tests |
| **Cloud Run Deployment** | Production `Dockerfile` + `scripts/deploy.sh` targeting `asia-south1` (Mumbai) with Cloud Secret Manager, `min-instances: 0`, `max-instances: 2` |

Haq checks waiting-period rejections and room-rent deductions. For anything outside those checks, it says so honestly. It explains policy wording and gives no medical advice or legal guarantee.

## Documents

| Read this | For |
|---|---|
| [HANDOFF.md](docs/HANDOFF.md) | Status, next tasks, decisions and known limits |
| [DEVELOPMENT.md](docs/DEVELOPMENT.md) | Code map, server routes, common changes and traps |
| [TESTING.md](docs/TESTING.md) | Step-by-step test with a real Gemini key |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Diagrams, with an editable draw.io file |
| [PLAN.md](docs/PLAN.md) | Requirements, verdict rules, privacy and risks |
| [AGENTS.md](AGENTS.md) | Rules for coding agents such as Antigravity |

## Continue in Antigravity

1. Open this `haq` folder as the workspace, not its parent folder.
2. Antigravity loads `AGENTS.md`, `.agents/rules` and `.agents/skills` by itself.
3. Start with: "Read docs/HANDOFF.md, tell me the status in simple language, then plan task 1."

The skills are `check-haq`, `try-with-stand-in`, `test-real-gemini`, `test-everything`, `review-with-coderabbit` and `release-haq`. Claude Code finds the same skills through `.claude/skills`.

## Set up on your computer

You need Node.js 24 or newer.

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:3000. "Try a sample" works straight away.

To try uploads, letters and questions without a key, use the pretend Gemini. It always returns the saved facts of one sample, here case 1. Run each command in its own terminal, then upload `samples/Case_1_wrong_rejection.pdf`.

```bash
npm run stand-in -- 1
```

```bash
npm run dev:stand-in
```

To check papers with real AI, copy `.env.example` to `.env.local` and add a Gemini key. Use a **paid** key: on the free tier, Google may use the papers to improve its products. Never commit the key or paste it into a chat.

Use made-up papers for testing. There are four sets in `samples/`.

## Checks

Run these before every commit:

```bash
npm run lint
```

```bash
npm run typecheck
```

```bash
npm test
```

```bash
npm run build
```

These use real Gemini, need a key and cost a little. The first tries every AI feature once and opens a report page. The others check one case and all four cases, three times each, and print the time. [TESTING.md](docs/TESTING.md) has the full steps.

```bash
npm run test:real
```

```bash
npm run test:live:case1
```

```bash
npm run test:live
```

## Test the container

You need a running container engine, such as Docker Desktop.

```bash
docker build -t haq .
```

```bash
docker run --rm -p 8080:8080 --env-file .env.local haq
```

Open http://localhost:8080. The health check is at `/api/health` and should show `{"status":"ok"}`.

## Deploy to Cloud Run

These steps follow Google's documentation but have **not been run for Haq yet**. They create a public website and can cost money. Use a Google Cloud project made only for Haq, and your own Google account, not a work one.

### 1. Get ready, once

1. Turn on billing for the Gemini key. On the free tier, Google may use people's papers to improve its products, and Haq's privacy notice would not be true.
2. Create a project at https://console.cloud.google.com/projectcreate and connect a billing account to it. Set a budget alert. It only warns you, so also limit the Gemini key.
3. Give Haq its own Google Cloud settings. Your usual account and project stay as they are.

```bash
gcloud config configurations create haq --no-activate
```

4. Sign in with your own account:

```bash
gcloud auth login --configuration haq
```

### 2. Go online

Put your project ID at the end:

```bash
npm run deploy -- your-haq-project-id
```

It shows the account and project, asks you to confirm twice, runs the checks, stores the Gemini key from `.env.local` in Secret Manager, and prints the web address. It refuses uncommitted changes and the project `app-911-ut-bo54`. Use the same command for every release.

### 3. Check it on a phone

1. `/api/health` shows `{"status":"ok"}`.
2. "Try a sample" opens.
3. A made-up claim gives the right verdict, using the camera.
4. "Delete now" clears everything.

Adding papers does not work over plain `http` on your home network. It needs the deployed `https` address.

### The same steps by hand

You only need these if the command above fails part way. They all use Haq's own Google Cloud settings.

#### Once per project

Set your project. Every command below names it, so nothing can land in another project by mistake.

```bash
export PROJECT=your-haq-project-id
```

Turn on the services:

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com --project "$PROJECT" --configuration haq
```

Let Cloud Build build the container:

```bash
gcloud projects add-iam-policy-binding "$PROJECT" --configuration haq --member "serviceAccount:$(gcloud projects describe "$PROJECT" --configuration haq --format 'value(projectNumber)')-compute@developer.gserviceaccount.com" --role roles/run.builder
```

Create an identity for Haq that has no other access:

```bash
gcloud iam service-accounts create haq-run --display-name "Haq service" --project "$PROJECT" --configuration haq
```

Store the Gemini key. Paste it when the cursor waits, then press Enter. It is not shown and not saved in your command history.

```bash
read -rs KEY && printf %s "$KEY" | gcloud secrets create haq-gemini-key --replication-policy automatic --data-file=- --project "$PROJECT" --configuration haq; unset KEY
```

Let only Haq read it:

```bash
gcloud secrets add-iam-policy-binding haq-gemini-key --member "serviceAccount:haq-run@$PROJECT.iam.gserviceaccount.com" --role roles/secretmanager.secretAccessor --project "$PROJECT" --configuration haq
```

Set a budget alert in Google Cloud and a quota for the Gemini key. An alert only warns you, so do not rely on it to stop spending.

#### Every release

```bash
gcloud run deploy haq --source . --project "$PROJECT" --configuration haq --region asia-south1 --service-account "haq-run@$PROJECT.iam.gserviceaccount.com" --set-secrets GEMINI_API_KEY=haq-gemini-key:1 --memory 1Gi --concurrency 20 --min-instances 0 --max-instances 2 --timeout 90 --allow-unauthenticated
```

If your organisation blocks public access, `--allow-unauthenticated` fails. Ask your administrator before trying another way.

Never set `GOOGLE_GENAI_DEBUG` in production, because it writes logs. The usage limits are in `src/config/limits.ts` and count separately in each running copy of Haq.

## Roll back

List the versions:

```bash
gcloud run revisions list --service haq --project "$PROJECT" --configuration haq --region asia-south1
```

Send everyone to an older one. This takes effect at once, and Google does not check that version's health again, so test `/api/health` straight after.

```bash
gcloud run services update-traffic haq --to-revisions REVISION_NAME=100 --project "$PROJECT" --configuration haq --region asia-south1
```

After you deploy a fix, send everyone to the newest version again:

```bash
gcloud run services update-traffic haq --to-latest --project "$PROJECT" --configuration haq --region asia-south1
```

If the Gemini key leaks, delete it in Google AI Studio first. Then add a new secret version and run `npm run deploy` again. It uses the newest version.

## Take Haq offline

This removes the website. It cannot be undone, but you can deploy again. The stored key and the built images stay in the project until you remove them.

```bash
gcloud run services delete haq --project "$PROJECT" --region asia-south1 --configuration haq
```

## Three-minute demo

Use "Try a sample". Every sample screen says "Not live AI", so say it too. Open Haq in English before you start.

| Time | Do | Say |
|---|---|---|
| 0:00 | Show the first screen | "The claim is rejected. The patient is still in hospital. The family has a letter full of jargon and no idea if the insurer is right. India's insurers handled about 3.26 crore health claims in a year and refused 8 percent." |
| 0:25 | **Try a sample**, then **Gallbladder surgery refused** | "This is a saved sample with made-up papers, not live AI. The insurer says a 24-month wait is not over." |
| 0:40 | Point to the verdict, scroll to the yellow lines | "Haq counts 42 months. The rejection looks wrong. Here is the letter's exact line, and here is the policy's." |
| 1:00 | **Write to the insurer** | "It prepares a letter. The family fills in the blanks and sends it. Haq never does." |
| 1:15 | **Delete now**, **Try a sample**, then **Cataract surgery refused** | "Haq is not against insurers. Here the wait is only 9 months, so it says the rejection looks right, and offers no challenge letter." |
| 1:40 | **Delete now**, choose **हिन्दी**, **नमूना देखें**, then the fourth sample | "Now in Hindi, and before admission. This room costs 8,000 rupees a day, but the policy covers 5,000. The family would pay 84,000. A cheaper room avoids that." |
| 2:10 | **सवाल पूछें**, then **अब मुझे क्या करना चाहिए?** | "They can ask what to do next, in their own language." |
| 2:25 | Show the first [architecture diagram](docs/diagrams/1-architecture.png) | "Gemini Flash-Lite reads. Gemini Decision 2 checks every quote. Tested code decides, never AI. If proof is missing, Haq asks for the paper. We store nothing." |
| 2:50 | Return to the first screen | "Haq means right. No family should lose a valid claim because they could not understand a letter." |

Before presenting:

- Practise with a timer.
- If the internet fails, use screenshots. The sample needs the internet to open.
- Do not say voice is working, or give accuracy or speed, until you have tested them.
- The 3.26 crore and 8 percent figures are for FY 2024-25, from [Insurance Business](https://www.insurancebusinessmag.com/asia/news/life-insurance/irdai-cannot-explain-why-health-insurance-claims-go-unpaid-583814.aspx), which quotes the regulator's annual report.

## License

Copyright (c) 2026 Jatin Kumar. **All Rights Reserved.** See [LICENSE](LICENSE) — source code is publicly viewable solely for Kaggle Gemini 4 Sprints hackathon judging and evaluation. Commercial use or redistribution requires written permission.
