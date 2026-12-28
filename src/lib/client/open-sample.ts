import { MAX_PAGES } from "@/config/limits";
import { SAVED_FACTS, type SampleId } from "@/lib/demo/saved-facts";
import type { Analysis } from "@/lib/facts";
import { decide } from "@/lib/rules/verdict";
import { fileToPages, type ClaimPage } from "./pages";

/** Files that are part of the app itself, so no server route or AI is involved. */
const SAMPLE_PAPERS: Record<SampleId, URL> = {
  wrong: new URL("../../../samples/Case_1_wrong_rejection.pdf", import.meta.url),
  valid: new URL("../../../samples/Case_2_valid_rejection.pdf", import.meta.url),
  papers: new URL("../../../samples/Case_3_more_papers_needed.pdf", import.meta.url),
  cost: new URL("../../../samples/Case_4_room_rent_check.pdf", import.meta.url),
};

/** Shows a saved sample. The facts are saved, and the verdict and sums are worked out here as usual. */
export async function openSample(id: SampleId): Promise<{ analysis: Analysis; pages: ClaimPage[] }> {
  const response = await fetch(SAMPLE_PAPERS[id]);
  if (!response.ok) throw new Error("Sample not available");
  const pages = await fileToPages(new File([await response.blob()], "sample.pdf"), MAX_PAGES);
  const facts = SAVED_FACTS[id];
  // Without a seal, the server would refuse these facts, so a sample can never reach the AI.
  return { analysis: { facts, decision: decide(facts), seal: "" }, pages };
}
