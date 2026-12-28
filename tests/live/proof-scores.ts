import { readFileSync } from "node:fs";
import type { GoogleGenAI } from "@google/genai";
import { PROOF_THRESHOLD } from "@/config/models";
import type { SampleId } from "@/lib/demo/saved-facts";
import type { FactName } from "@/lib/facts";
import { geminiClient } from "@/lib/server/gemini";
import { proveFacts } from "@/lib/server/prove-facts";
import type { ReadFact, ReadFacts } from "@/lib/server/read-papers";
import { SAMPLE_CASES } from "../readings";

// Shows how sure the real proof model is about true facts and about false ones. Costs a little money.
// Use it to choose PROOF_THRESHOLD: every false fact must stay below it.
const found = (value: string, page: number, quote: string): ReadFact => ({ status: "found", value, page, quote });

/** False statements built from words that really are in the papers, so only the proof model can catch them. */
const FALSE_FACTS: Record<SampleId, Partial<Record<FactName, ReadFact>>> = {
  wrong: {
    insurerReason: found("other", 1, "the 24-month waiting period for gallstones has not been completed."),
    clauseKind: found("pre_existing", 2, "4.2(b) Listed conditions."),
    policyStart: found("2024-03-10", 2, "Renewed 10 March 2024, 10 March 2025 and 10 March 2026."),
    renewalDates: found("2024-03-10,2025-03-10", 2, "Renewed 10 March 2024, 10 March 2025 and 10 March 2026."),
    continuousCover: found("no", 2, "No break in cover."),
    conditionCovered: found("yes", 2, "hernia"),
    accidentStatus: found("yes", 3, "Not caused by an accident."),
    firstDiagnosis: found("2026-10-04", 3, "Admission date 4 October 2026"),
  },
  valid: {
    conditionCovered: found("no", 2, "cataract"),
    policyStart: found("2026-11-12", 3, "Admission date 12 November 2026"),
    admissionDate: found("2026-01-15", 2, "First policy start date 15 January 2026"),
    accidentStatus: found("yes", 3, "Not caused by an accident."),
  },
  papers: {
    clauseKind: found("listed_condition", 2, "4.2(a) Pre-existing diseases."),
    accidentStatus: found("no", 3, "Known high blood pressure."),
    firstDiagnosis: found("2026-08-20", 3, "Admission date 20 August 2026"),
  },
  cost: {
    sumInsured: found("284000", 2, "Total Rs 2,84,000"),
    roomRent: found("5000", 2, "Other room available: twin sharing, Rs 5,000 per day."),
    otherRoomRent: found("8000", 2, "Room selected Single deluxe, Rs 8,000 per day"),
    billTotal: found("120000", 2, "Surgeon and anaesthetist Rs 1,20,000"),
    reducedCharges: found("Medicines, implants", 1, "Medicines, implants and diagnostic tests are not reduced."),
    exemptCharges: found("surgeon, nursing", 1, "Associated medical charges are surgeon, anaesthetist, operation theatre, nursing and consultation charges."),
  },
};

/** The real client, but it also notes every score. */
function listeningClient(scores: Map<string, number>): GoogleGenAI {
  const { decisions } = geminiClient();
  const create = async (...input: Parameters<typeof decisions.create>) => {
    const response = await decisions.create(...input).catch((error: { status?: number }) => {
      console.error(`Google answered with code ${error.status}`);
      throw error;
    });
    const { answers = {} } = response as { answers?: Record<string, { type: string; noul?: number }> };
    for (const [name, { noul }] of Object.entries(answers)) scores.set(name, noul ?? 0);
    return response;
  };
  return { decisions: { create } } as unknown as GoogleGenAI;
}

async function scoresFor(photos: string[], reading: ReadFacts): Promise<Map<string, number>> {
  const pages = photos.map((name, index) => ({ page: index + 1, base64: readFileSync(`samples/photos/${name}.jpg`).toString("base64") }));
  const scores = new Map<string, number>();
  await proveFacts({ ai: listeningClient(scores), signal: new AbortController().signal }, pages, reading, []);
  return scores;
}

const runs = SAMPLE_CASES.map(async ({ id, photos, reading }) => {
  const wrong = FALSE_FACTS[id];
  const [trueScores, mixedScores] = await Promise.all([scoresFor(photos, reading), scoresFor(photos, { ...reading, ...wrong })]);
  return {
    trueOnes: [...trueScores].map(([name, score]) => ({ name: `${id}.${name}`, score })),
    falseOnes: Object.keys(wrong).map((name) => ({ name: `${id}.${name}`, score: mixedScores.get(name) ?? null })),
  };
});
const results = await Promise.all(runs);
const trueOnes = results.flatMap((result) => result.trueOnes).sort((a, b) => a.score - b.score);
const falseOnes = results.flatMap((result) => result.falseOnes).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

const list = (rows: { name: string; score: number | null }[]) => rows.map(({ name, score }) => `  ${score?.toFixed(3) ?? "refused by plain code"}  ${name}`).join("\n");
console.log(`Threshold: ${PROOF_THRESHOLD}\n\nFalse facts, highest first. All must be below the threshold:\n${list(falseOnes)}`);
console.log(`\nTrue facts below 0.95, lowest first (${trueOnes.length} checked):\n${list(trueOnes.filter(({ score }) => score < 0.95))}`);
process.exitCode = falseOnes.some(({ score }) => (score ?? 0) >= PROOF_THRESHOLD) ? 1 : 0;
