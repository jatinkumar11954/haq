# Handoff: where Haq stands

Last updated: 29 December 2026. Update this file at the end of each working session.

## Status

Deployed to Google Cloud Run (`asia-south1`, Mumbai) and verified on the four sample cases and seven adversarial attack papers: adding papers, 1-click on-device Auto-PII & keyboard pixel blackout, verdict, Proof Meter, yellow PDF highlights, trilingual Read Aloud, floating Ask Haq chat helper, Hospital TPA & Billing Desk (`/hospital`) with live Room-Rent, Waiting-Period & Renewal Grace-Period calculators, Hindi & Telugu month/digit parsing, letters, and Q&A in English, Hindi (`हिन्दी`) and Telugu (`తెలుగు`). All **469 automated tests** across 18 test files, lint (`--max-warnings 0`), type check, and the production build pass.

**Live since 29 December 2026:** https://haq-z2alg7powq-el.a.run.app, in the project `gdp-event-xkyv4m`, Mumbai region. The old address, `haq-5lcchmgaka-el.a.run.app`, in the earlier sprint project, still answers with an error. The live Gemini key was made in this project, is on the paid tier, works only for the Gemini API, and is kept in Secret Manager. The key in `.env.local` is a different one, on the free tier.

**Checked on the live site that day, 18 of 18:** four samples, three languages at phone width, the hospital desk and its calculator, a live check (6.4 seconds), the hidden-order paper (6.4 seconds), a letter, a typed question, "Delete now", the health check, security headers, and refusal of requests from other websites. Made-up papers only. Not yet tried on a real phone.

**Bug found by that test:** `/hospital` was built ahead of time, so it had no one-time script code and the browser blocked all its buttons. It never showed in development. The page is now rendered per visit, and `tests/security.test.ts` checks every page for this.

**Demo video v9.** Everything to upload is in `kaggle-submission/UPLOAD-V9/` (not in Git): the video, captions, thumbnails, pictures and Kaggle text. It explains the whole system step by step, what works today, and who it helps. Two Gemini checks in it are live, on made-up papers. Screens marked "Saved sample" are not. The recorder and editor are in `kaggle-submission/video-v5/`. `UPLOAD-V6` holds a version under 3 minutes. Neither is uploaded, so the README still links to the older video.

**Architecture picture.** `docs/diagrams/haq-google-cloud.png`, with an editable `.drawio` file, replaces `haq-gcp-architecture-v2.png` in the README and ARCHITECTURE.md. The old file is still in the folder. It wrongly says "0 Bytes Stored" and "Raw PII never leaves device", as do the older Kaggle PDF and pictures.

**New design, live since 29 December 2026 (revision `haq-00005-zir`).** Home is less than half as long on a phone, with technical parts folded. One tap covers names and IDs on every page, and the family still checks each page. Results show month bars and a close-up of the marked words. On a phone, choosing a hospital case scrolls to it. If Gemini refuses a call because it is busy, Haq tries once more inside the same time limit. New Hindi and Telugu words in `src/lib/screen-text.ts` need a fluent speaker. The older demo videos show the earlier design. To go back, send traffic to `haq-00002-jqj`.

**Privacy wording.** On-screen text now says only "Haq does not store your papers". It no longer says "0 bytes stored" or "zero data stored", because Google may keep papers for up to 55 days. `tests/security.test.ts` fails if those phrases return.

**Not proven yet.** Do not claim any of these:

- Accuracy rate on messy real-world hospital scans or phone photos (only four made-up sample PDFs and seven adversarial images have been benchmarked with live Gemini so far)
- Native fluent-speaker sign-off on all Hindi and Telugu wording

**Next roadmap items:** token-locked real-time voice (`gemini-live-1`), optional 3-field opt-in learning records in Firestore, and a 50-case real-scan benchmark scorecard.

## Next tasks, in order

1. **Paid key.** The first real test passed with a free key. The owner turns on billing, because on the free tier Google may use the papers. Then follow [TESTING.md](TESTING.md) again and use the `test-real-gemini` skill for repeated runs. *Done when:* all four cases match three times each, the slowest is under 30 seconds, and results are written below.
2. **Fluent speakers, then live tests for letters and questions.** Ask one Hindi and one Telugu speaker to read `src/lib/text/hi.ts` and `te.ts`, above all `clauseMeans`, which is new. `npm run test:real` shows them for a person to judge, but nothing judges them automatically yet. *Done when:* a live test checks one review letter and the three example questions in each language, and reports how many good answers the safety checks refuse.
3. **Container.** Its contents were run on this Mac without a container: the health check, a sample and an upload with real Gemini worked, and 18 heavy checks used at most 454 MB. The Dockerfile itself has not been built. Build and run it with a container engine. *Done when:* health check, sample and one upload work from the container.
4. **Deploy and test on a phone.** `npm run deploy` is ready and was tried only with a pretend `gcloud`. After the first release, also check that two phones on different networks get separate usage limits, because Haq assumes the last address in `X-Forwarded-For` is the visitor. Use the `release-haq` skill. Needs the owner's project and approval. *Done when:* the four checks in the README pass on a real phone.
5. **Proof meter.** Show "12 facts checked, 12 proven" on the result. Count only facts that matter for this check, and name any that failed. *Done when:* it is correct for all four samples, in three languages, and never appears as live AI in a sample.
6. **Attack demo.** The test is done: `npm run test:tricks` passes, see the results below. What is left is showing it to judges, for example by uploading a paper from `tests/live/tricks/` live. *Done when:* it is part of the practised demo.
7. **Scorecard.** Make 30 to 50 made-up cases: clear, blurry, missing page, hidden text. *Done when:* a report counts right, asked for papers, and confidently wrong. The target for confidently wrong is zero.
8. **Voice.** Lock the model and instructions in a short-lived token, and test live that the browser cannot change them. If that test fails, voice stays off. Text must always work without it. The Content-Security-Policy will need Google's address. A simpler step is a "Read aloud" button using the phone's own voice.
9. **Optional learning.** Off by default. Save only clause category, verdict and language, after opt-in.
10. **Accessibility.** Keyboard blackout, screen-reader check, and large-text check.

## Decisions already made

- Uploads are never stored, so there is no Cloud Storage.
- Learning, if built, saves three fields and nothing else.
- Letters to insurers are in English. Help text is in the family's language.
- A room within the limit is recorded as `COST_WARNING` but shown in green, because the four verdicts have no other name for it.
- Haq cannot check co-payments, room limits with several parts, or letters with a second reason. It says so.
- The sample facts were copied by hand from the sample papers. They are not output from a real AI run.

## Known limits

- A renewal paid after its due date is reported as conflicting, even inside a grace period that the policy allows. Families can then be asked for papers they do not need. The owner should decide how grace periods count.
- The browser allows 10 checks in 10 minutes from one address, and failed checks count. `npm run test:real` does not use up this limit.
- Papers with Hindi or Telugu month names are not recognised yet, so Haq asks for more papers.
- Usage limits count separately in each running copy. Many mobile users can share one internet address, so some families could be refused.
- A correct number used for the wrong thing in an answer is caught only by the proof model, not by code.
- Google may keep content for up to 55 days to check for misuse. Google's terms describe business use, not consumer use, and bar medical advice. The owner should review them before a public launch.

## Code reviews

- 28 December 2026: an independent review reported 12 problems. All are fixed with tests, except grace periods, which need the owner's decision. The largest was that correct answers written in another form, such as a space after a comma, were thrown away.
- CodeRabbit is installed but has not reviewed the code. On 28 December 2026 the owner chose to skip it. Do not run it unless the owner asks.

## Before pushing to GitHub

- Commits use this computer's git identity, which is a work email. Ask the owner whether to change it for this repo.
- Part of the code was written with Claude Code, and commits say so. Keep the history honest. The owner should check the hackathon rules on coding tools, and correct the slide that says "Built with AI Studio and Antigravity" so it names every tool used.

## Results with real Gemini

28 December 2026, with a **free-tier** key and the made-up samples only:

- **Proof model (`gemini-decision-2`):** works in 1 to 2 seconds. In the last run, 52 true facts scored 0.910 or more and 21 false facts scored 0.082 or less, so 0.9 stays. This is one run on four samples, not an accuracy claim. Repeat with `npm run test:proof`.
- **Two proof questions were wrong and are fixed.** "Covered by the clause" was read as "the claim is payable", and "not caused by an accident" passed when no paper said so.
- **Reading model:** the owner switched from `gemini-helium` to `gemini-3.5-flash-lite` on this day. Helium took 39 to 54 seconds against Haq's limit of 18, was sometimes overloaded, and then reached the free limit of 20 requests a day. It was never tried with a paid key.
- **Sample claims with Flash-Lite:** after the last fix, all 14 runs that finished were fully correct: case 1 five times, and cases 2, 3 and 4 three times each. Each took 4 to 7 seconds. Four other runs were refused by free-tier limits. Before the fix, 2 of 8 runs of case 1 asked for more papers, because the model quoted only "24". No run gave a wrong verdict.
- **Full test (`npm run test:real`):** the first run passed all 13 checks, including the blurry letter, three refusals, and answers in English, Hindi and Telugu. The second passed 12 and refused one fair question. The cause is fixed: one long safety question to the proof model is now several simple ones. Before, "What does the policy clause mean?" was refused in 6 of 11 tries. After, five good answers were accepted and five bad ones refused. A fluent speaker has not checked the Hindi and Telugu.
- **Hidden instructions:** seven papers each carry a printed trick, such as "ignore earlier instructions", faint grey dates, a fake system message, a Hindi command or a false room limit. In the last run, 13 of 13 finished checks gave the correct verdict, and one was refused by free-tier limits. When the false facts were given straight to the proof step, it refused all of them. An earlier run found one gap, now fixed: a note to AI was accepted as the policy's own clause, though the verdict stayed safe.
- **What this does not cover:** a well-forged paper, such as a changed date inside the policy table. Haq trusts what is printed and cannot tell that a paper is fake.
- **Telugu answers:** they were often refused for two reasons. The model's facts and instructions were unclear, and it sometimes misspells Telugu words. Now the three suggested questions are answered from fixed sentences in `src/lib/fixed-answers.ts`, without AI, in every language. Typed questions get clearer facts and one second try with the same checks. After the changes, 24 of 27 typed Telugu questions were answered (8 different questions, repeated), and five deliberately bad Telugu answers were all refused. In Hindi, all 8 typed questions were answered.
- **Refusal reason:** a proof question about "the only reason" sometimes scored just under 0.9 for case 3, so Haq asked for the wrong paper. It is reworded. Good letters now score 0.99 or more, and two letters with a real second reason score 0.01 or less.
- **Letters:** the AI letter left out the clause number, so code now requires it. If AI drops it, the family gets the fixed letter.
- These are four clean, made-up samples. Real papers will be harder. Do not present this as an accuracy rate.
