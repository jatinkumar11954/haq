import type { Analysis } from "@/lib/facts";
import { decide } from "@/lib/rules/verdict";
import type { AiSession } from "./gemini";
import { proveFacts } from "./prove-facts";
import { readPapers } from "./read-papers";
import { sealFacts } from "./seal";
import type { Upload } from "./uploads";

export async function analyzeClaim(
  session: AiSession,
  { pages, blackedOutPages }: Upload,
  onStep: (step: "reading" | "checking") => void = () => {},
): Promise<Analysis> {
  onStep("reading");
  const read = await readPapers(session, pages);
  onStep("checking");
  const facts = await proveFacts(session, pages, read, blackedOutPages);
  return { facts, decision: decide(facts), seal: sealFacts(facts) };
}
