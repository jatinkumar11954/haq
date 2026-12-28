import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyzeClaim } from "@/lib/server/analyze";
import { geminiClient } from "@/lib/server/gemini";
import { expectSampleResult } from "../expected";
import { SAMPLE_CASES } from "../readings";

// Uses the real Gemini API and costs money. Run with: npm run test:live
const RUNS = 3;
const TARGET_SECONDS = 30;

describe("samples with real Gemini", () => {
  it.each(SAMPLE_CASES)("$file photos give the expected result in time", async ({ file, photos }) => {
    const pages = photos.map((name, index) => ({
      page: index + 1,
      base64: readFileSync(`samples/photos/${name}.jpg`).toString("base64"),
    }));
    const seconds: number[] = [];
    for (let run = 0; run < RUNS; run++) {
      const started = performance.now();
      expectSampleResult(file, await analyzeClaim({ ai: geminiClient(), signal: new AbortController().signal }, { pages, blackedOutPages: [] }));
      seconds.push((performance.now() - started) / 1000);
    }
    console.log(`${file}: ${seconds.map((s) => s.toFixed(1)).join(", ")} seconds`);
    expect(Math.max(...seconds)).toBeLessThan(TARGET_SECONDS);
  });
});
