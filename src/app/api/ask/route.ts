import { z } from "zod";
import { MAX_QUESTION_LENGTH } from "@/config/limits";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { answerQuestion } from "@/lib/server/answer-question";
import { answerAboutClaim } from "@/lib/server/claim-route";
import { factsSchema } from "@/lib/server/seal";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const languageCodes = LANGUAGES.map(({ code }) => code) as [Language, ...Language[]];

const bodySchema = z.strictObject({
  facts: factsSchema,
  seal: z.string().max(100),
  question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
  language: z.enum(languageCodes),
});

export function POST(request: Request) {
  return answerAboutClaim(request, "ask", bodySchema, async (session, checked, { question, language }) => ({
    answer: await answerQuestion(session, checked, question, language),
  }));
}
