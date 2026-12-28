import { startFakeGemini } from "./fake-gemini";
import { SAMPLE_CASES } from "./readings";

// A pretend Gemini for trying the app on this computer without a key.
// It returns the saved reading of one sample, whatever pages are sent. Never present its results as AI.
const PORT = 8099;
const DELAY_MS = 800;

const number = Number(process.argv[2] ?? 1);
const sample = SAMPLE_CASES[number - 1];
if (!sample) throw new Error(`Choose a case from 1 to ${SAMPLE_CASES.length}`);

const { url } = await startFakeGemini({ reading: sample.reading, delayMs: DELAY_MS }, PORT);
console.log(`Stand-in AI for case ${number} is running at ${url}. Upload samples/${sample.file}. Press Ctrl+C to stop.`);
