# Test Haq with a real Gemini key

Allow about 30 minutes. Use only the made-up papers in `samples/`. A full run costs a little money, so set a spending limit in Google AI Studio first.

## 1. Add the key

1. Open https://aistudio.google.com/apikey and sign in.
2. Create a key in a project with **billing turned on**, then check that the key's row does not say "Free tier". Two reasons:
   - On the free tier, Google may use the papers to improve its products.
   - A free key has low limits. Running several tests close together gives `BUSY`. Wait a minute and try again.
3. Copy the settings file. This does not replace a file you already have.

```bash
cp -n .env.example .env.local
```

4. Open it, paste the key after `GEMINI_API_KEY=`, and save. Never paste the key into a chat.

```bash
open -e .env.local
```

## 2. Test every AI feature with one command

```bash
npm run test:real
```

It tests the key first, then the four sample claims, a blurry letter, letters, questions in three languages and questions Haq must refuse. A report page opens in your browser.

- **Green:** passed.
- **Yellow:** safe, but Haq was too careful. Open the card to see which fact it missed.
- **Red:** wrong or stopped. Fix it before showing Haq to anyone.

If the key does not work, the command says why in simple words. `Stopped: BUSY` on a card means Google refused because of a limit or an overload.

To check that instructions hidden in a paper cannot change the verdict, run `npm run test:tricks`. With a free key it can take 3 minutes, because it waits when Google says to slow down.

To see how sure the proof model is about true and false facts, run `npm run test:proof`.

To see the report without a key, run `npm run test:real -- --stand-in`. That uses a pretend Gemini and proves nothing about the AI.

## 3. Try the app yourself

```bash
npm run dev
```

Open http://localhost:3000 and make the window as narrow as a phone.

| Upload from `samples/` | Haq should say |
|---|---|
| `Case_1_wrong_rejection.pdf` | The rejection looks wrong. 42 months are complete and 24 were needed |
| `Case_2_valid_rejection.pdf` | The rejection looks right |
| `Case_3_more_papers_needed.pdf` | More papers are needed, with a list |
| `Case_4_room_rent_check.pdf` | The family may pay Rs 84,000 |

For each one, open the proof, write the letter, ask a question in your own words, and press "Delete now". Repeat case 1 in Hindi and Telugu.

The app allows 10 checks in 10 minutes. If it says "Too many tries", wait, or stop `npm run dev` and start it again.

Also try to break it: a blurry photo, one page only, a wrong kind of file, the internet off during a check, and "Delete now" in the middle of a check.

A computer can only show a phone-sized window. Testing on a real phone needs the deployed `https` address, because phones block the needed features over plain `http`.

## 4. Repeat for accuracy and speed

```bash
npm run test:live
```

This runs each case three times and fails if any check takes 30 seconds or more. Write the date and results in [HANDOFF.md](HANDOFF.md). Only then may you state accuracy or speed to anyone.

## 5. Review the code with CodeRabbit

CodeRabbit sends the code to its own servers. Sign in once:

```bash
coderabbit auth login
```

Then ask your coding agent: "Use the review-with-coderabbit skill." The free plan allows about 3 reviews an hour.
