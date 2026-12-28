---
name: test-everything
description: Tests every Haq feature with real Gemini and in the real app, checks the screens at phone width, and reports what a family would see. Use when the owner wants a full real-world test, or before a demo or release.
---

# Test everything in Haq

The first two steps with real Gemini cost a little money. The owner must have added a paid key to `.env.local`. Never open or print that file. Use only the made-up papers in `samples/`.

## 1. AI features

Run `npm run test:real`. It tests the key, all four sample claims, a blurry letter, letters, questions in three languages, and questions Haq must refuse. It then opens a report page from `test-report/`.

Then run `npm run test:tricks`. It checks that instructions hidden in a paper cannot change the verdict. Any "Fooled" result comes first in the report.

Without a key, `npm run test:real -- --stand-in` tests the program only. Never call that a real result.

| Report says | Meaning | Do |
|---|---|---|
| Correct | Verdict and every number match | Nothing |
| Not sure, asked for papers | Safe, but Haq missed a fact | Read the notes on the card, then fix reading or proof |
| Wrong or Guessed | Worst result | Stop and fix this first |
| Stopped: TIMEOUT | Google was too slow | Run again. If it repeats, see the time limits in `src/config/models.ts` |
| Refused a fair question | Safety check is too strict, or AI strayed | Compare with `src/lib/server/text-check.ts` |

## 2. The app itself

Run `npm run dev` and open http://localhost:3000 in a browser at 375 pixels wide. Do this in English, then repeat the main path in Hindi and Telugu.

1. **Try a sample:** open all four. Each must say "Not live AI".
2. **Add papers:** upload `samples/Case_1_wrong_rejection.pdf`. Hide one detail with the blackout tool, then check the claim.
3. **Result:** the verdict comes first, and the yellow marks sit on the right words.
4. **Reply and questions:** write the letter, copy it, then ask one question.
5. **Delete now:** nothing remains, also after the back button.
6. **Problems:** upload a text file, turn the network off during a check, and press "Delete now" during a check. Each must show simple words and a way forward.

## 3. How it looks and feels

Check every screen for these, and take a screenshot of each fault:

- One clear main button, and nothing wider than the screen
- Text at least 16 pixels, buttons at least 44 pixels tall, readable contrast
- Everything works with the Tab key, with a visible focus outline
- No English left in Hindi or Telugu, and no cut-off words
- No error in the browser console

## 4. Report

List faults worst first, with the screen, the steps and a screenshot. Then list what passed and what was not tested. Update "Results with real Gemini" in `docs/HANDOFF.md`. Ask before changing code.
