import { SAVED_FACTS } from "@/lib/demo/saved-facts";
import { FACT_NAMES, type Fact, type Facts } from "@/lib/facts";
import type { ReadFact, ReadFacts } from "@/lib/server/read-papers";

const toRead = ({ state, value, page, quote }: Fact): ReadFact => ({ status: state === "PROVEN" ? "found" : "missing", value, page, quote });

/** Turns saved sample facts into what a model would have to read. They never use Expected_results.json. */
export function toReading(facts: Facts): ReadFacts {
  const single = Object.fromEntries(FACT_NAMES.map((name) => [name, toRead(facts[name])])) as Omit<ReadFacts, "billLines">;
  return { ...single, billLines: facts.billLines.map((line) => ({ ...toRead(line), label: line.label, kind: line.kind })) };
}

export const CASE_1_READING = toReading(SAVED_FACTS.wrong);
