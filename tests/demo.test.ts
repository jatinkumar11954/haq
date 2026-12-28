import { readFileSync } from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { CLAIM_TEXT } from "@/lib/claim-text";
import { findQuote, type TextItem } from "@/lib/client/highlight";
import { sampleAnswer, sampleReply } from "@/lib/demo/replies";
import { SAMPLE_IDS, SAVED_FACTS } from "@/lib/demo/saved-facts";
import { LANGUAGES } from "@/lib/i18n";
import { decide } from "@/lib/rules/verdict";
import { factsSchema } from "@/lib/server/seal";
import { expectSampleResult } from "./expected";
import { SAMPLE_CASES } from "./readings";

const checkedSample = (id: (typeof SAMPLE_IDS)[number]) => ({ facts: SAVED_FACTS[id], decision: decide(SAVED_FACTS[id]) });

async function readPages(file: string): Promise<TextItem[][]> {
  const task = getDocument({ data: new Uint8Array(readFileSync(`samples/${file}`)), verbosity: 0 });
  const pdf = await task.promise;
  const pages: TextItem[][] = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const { items } = await (await pdf.getPage(number)).getTextContent();
    pages.push(items.flatMap((item) => ("str" in item && item.str.trim() ? [{ text: item.str, x: 0, y: 0, width: 1, height: 1 }] : [])));
  }
  await task.destroy();
  return pages;
}

describe.each(SAMPLE_CASES)("saved sample $id", ({ id, file }) => {
  it("gives the expected verdict and numbers", () => expectSampleResult(file, checkedSample(id)));

  it("quotes only words that can be highlighted on the stated page", async () => {
    const pages = await readPages(file);
    const facts = Object.values(SAVED_FACTS[id]).flat().filter(({ state }) => state === "PROVEN");
    const notFound = facts.filter(({ page, quote }) => !findQuote(pages[page! - 1], quote!));
    expect(notFound).toEqual([]);
  });

  it("would be refused by the server, so it can never reach the AI", () => {
    expect(factsSchema.safeParse(SAVED_FACTS[id]).success).toBe(true);
    expect(readFileSync("src/lib/client/open-sample.ts", "utf8")).toContain('seal: ""');
  });

  it.each(LANGUAGES)("is labelled and complete in $name", ({ code }) => {
    const text = CLAIM_TEXT[code];
    const checked = checkedSample(id);
    const reply = sampleReply(checked, code);
    // Letters are in English for the insurer, so their label is too.
    expect([text.sample.label, CLAIM_TEXT.en.sample.label]).toContain(reply.split("\n")[0]);
    expect(reply).not.toContain(text.aiNote);
    for (const question of text.ask.examples) {
      const answer = sampleAnswer(id, checked, question, code);
      expect(answer).toBeTruthy();
      expect(answer).not.toMatch(/undefined|null/);
    }
    expect(sampleAnswer(id, checked, "Something else", code)).toBeNull();
  });
});

describe("the demo label", () => {
  it("says it is not live AI in every language", () => {
    expect(CLAIM_TEXT.en.sample.label).toMatch(/not live AI/i);
    expect(CLAIM_TEXT.hi.sample.label).toContain("लाइव AI नहीं");
    expect(CLAIM_TEXT.te.sample.label).toContain("లైవ్ AI కాదు");
  });
});

describe("what goes into the container", () => {
  it.each([".dockerignore", ".gcloudignore"])("%s leaves out expected results, photos and keys", (file) => {
    const lines = readFileSync(file, "utf8").split("\n");
    for (const entry of ["samples/Expected_results.json", "samples/photos", ".env*", "tests"]) expect(lines).toContain(entry);
    expect(lines).not.toContain("samples");
  });
});
