import { readFileSync } from "node:fs";
import { FACT_NAMES, type Checked, type ErrorCode, type Fact, type FactName } from "@/lib/facts";
import { decide } from "@/lib/rules/verdict";
import { VALUE_IS_IN_QUOTE } from "@/lib/server/fact-checks";
import type { AiSession, PageImage } from "@/lib/server/gemini";
import { proveFacts } from "@/lib/server/prove-facts";
import { readPapers, type ReadFacts } from "@/lib/server/read-papers";
import { tidyValue } from "@/lib/server/tidy-value";
import type { Result } from "./report-page";

export const photosOf = (names: string[], folder = "samples/photos"): PageImage[] =>
  names.map((name, index) => ({ page: index + 1, base64: readFileSync(`${folder}/${name}.jpg`).toString("base64") }));

/** Runs one check, times it, and turns an error into a failed result instead of ending the run. */
export async function timed(title: string, run: () => Promise<Omit<Result, "title" | "seconds">>): Promise<Result> {
  const started = performance.now();
  const outcome = await run().catch((error: { code?: ErrorCode }) => ({ tone: "bad" as const, outcome: `Stopped: ${error.code ?? "UNEXPECTED_ERROR"}` }));
  const result = { title, seconds: (performance.now() - started) / 1000, ...outcome };
  console.log(`${result.seconds.toFixed(1).padStart(5)} s  ${result.outcome}  (${title})`);
  return result;
}

/** The same steps as analyzeClaim, but keeps what the AI first read. Safe to show, because the sample papers are made up. */
export async function checkPapers(session: AiSession, pages: PageImage[]) {
  const read = await readPapers(session, pages);
  const facts = await proveFacts(session, pages, read, []);
  return { read, checked: { facts, decision: decide(facts) } };
}

/** Says which step dropped each fact, so a failed case can be fixed. */
export function droppedFacts(read: ReadFacts, facts: Checked["facts"]): string[] {
  const note = (name: string, { value, quote }: ReadFacts[FactName], passedCode: boolean) =>
    `${name}: read "${value}" from "${quote}". ${passedCode ? "The proof model was not sure." : "The plain-code check refused it."}`;
  const isDropped = ({ state }: Fact) => state === "NOT_PROVEN";
  const single = FACT_NAMES.filter((name) => isDropped(facts[name])).map((name) => {
    const { value, quote } = read[name];
    return note(name, read[name], Boolean(value && quote && VALUE_IS_IN_QUOTE[name](tidyValue(name, value), quote, read)));
  });
  const lines = facts.billLines.flatMap((line, index) => (isDropped(line) ? [`Bill line "${line.label}" (${line.kind}): read "${read.billLines[index].value}", not proven.`] : []));
  return [...single, ...lines];
}
