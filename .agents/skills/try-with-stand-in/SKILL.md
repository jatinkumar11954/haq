---
name: try-with-stand-in
description: Runs the real Haq app on this computer with a pretend Gemini, so uploads, verdicts, letters and questions can be tried without a key. Use to check a screen or flow in the browser.
---

# Try Haq with the stand-in AI

1. In one terminal, start the stand-in for a case from 1 to 4: `npm run stand-in -- 3`
2. In a second terminal, start the app: `npm run dev:stand-in`
3. Open http://localhost:3000 and upload the sample PDF that the first terminal names.

The stand-in returns that sample's saved facts whatever pages you upload. Letters use the fixed safe letter, and questions get "I cannot answer that". It proves the app's flow, not AI accuracy. Never describe the result as live AI.

Check at a 375-pixel width, in all three languages, with no sideways scrolling and no console errors. Then press "Delete now" and check that nothing remains.

Stop both terminals when you finish.
