import type { GoogleGenAI } from "@google/genai";
import { MODELS } from "@/config/models";
import { toGeminiSchema } from "@/lib/server/generate-json";
import { readFacts } from "@/lib/server/read-papers";

const HELP: Record<number, string> = {
  400: "Google refused the key or the request. Copy the key again from Google AI Studio, with no spaces.",
  401: "Google does not accept this key. Make a new one in Google AI Studio.",
  402: "Google wants payment. Check billing in Google AI Studio.",
  403: "This key may not use Gemini. Check that the Gemini API is on, and that the key has no wrong restrictions.",
  404: "This key cannot use this model. Check the model name in src/config/models.ts and the access of your Google project.",
  429: "The key works, but its limit or credit is used up. Check billing and limits in Google AI Studio.",
};

const FORM_PROBLEM = "The key works, but Google refused the form Haq asks it to fill. Simplify readFacts in src/lib/server/read-papers.ts.";

/** One tiny question to each model, then the real form that Google must fill. Returns simple advice, never Google's own message, which could quote the request. */
export async function findKeyProblem(ai: GoogleGenAI): Promise<string | null> {
  const input = [{ type: "text" as const, text: "The sky is blue." }];
  const questions = { check: { type: "noul" as const, instructions: "Does the text name a colour?" } };
  const form = { type: "text" as const, mime_type: "application/json" as const, schema: toGeminiSchema(readFacts) };
  const calls: { model: string; call: () => Promise<unknown>; on400?: string }[] = [
    { model: MODELS.read, call: () => ai.interactions.create({ model: MODELS.read, store: false, input }) },
    { model: MODELS.proof, call: () => ai.decisions.create({ model: MODELS.proof, input, questions }) },
    { model: MODELS.read, call: () => ai.interactions.create({ model: MODELS.read, store: false, input, response_format: form }), on400: FORM_PROBLEM },
  ];
  for (const { model, call, on400 } of calls) {
    try {
      await call();
    } catch (error) {
      const status = (error as { status?: number }).status;
      const advice = (status === 400 && on400) || (status && HELP[status]) || "Google could not be reached. Check your internet and try again.";
      return `${model}: ${advice}${status ? ` (code ${status})` : ""}`;
    }
  }
  return null;
}
