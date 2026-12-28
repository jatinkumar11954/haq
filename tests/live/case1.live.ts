import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { analyzeClaim } from "@/lib/server/analyze";
import { geminiClient } from "@/lib/server/gemini";

// Uses the real Gemini API and costs money. Run with: npm run test:live
const expected = JSON.parse(readFileSync("samples/Expected_results.json", "utf8"))[0];
const RUNS = 3;

it("Case 1 photos give the expected result within 30 seconds", async () => {
  const pages = ["letter", "policy", "hospital"].map((name, index) => ({
    page: index + 1,
    base64: readFileSync(`samples/photos/Case_1_${name}.jpg`).toString("base64"),
  }));
  const seconds: number[] = [];
  for (let run = 0; run < RUNS; run++) {
    const started = performance.now();
    const { decision, facts } = await analyzeClaim({ ai: geminiClient(), signal: new AbortController().signal }, { pages, blackedOutPages: [] });
    seconds.push((performance.now() - started) / 1000);
    expect(decision.failures).toEqual([]);
    expect(decision).toMatchObject({
      verdict: expected.verdict,
      completedMonths: expected.completed_months,
      requiredMonths: expected.required_months,
    });
    expect(facts.policyStart.value).toBe(expected.policy_start);
    expect(facts.admissionDate.value).toBe(expected.admission);
  }
  console.log(`Live times in seconds: ${seconds.map((s) => s.toFixed(1)).join(", ")}`);
  expect(Math.max(...seconds)).toBeLessThan(30);
});
