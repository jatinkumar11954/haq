import { CLAIM_TEXT } from "@/lib/claim-text";
import { writeExplanation } from "@/lib/explanation";
import type { Checked } from "@/lib/facts";
import { fixedAnswer } from "@/lib/fixed-answers";
import type { Language } from "@/lib/i18n";
import { paperRequestLetter, reviewLetter } from "@/lib/letters";
import { planReply } from "@/lib/rules/reply";
import type { SampleId } from "./saved-facts";

/** The label is part of the text, so a copied or downloaded sample still says what it is. */
export function sampleReply(checked: Checked, language: Language): string {
  const plan = planReply(checked.decision);
  const { label } = CLAIM_TEXT[language].sample;
  if (plan.kind === "REVIEW_REQUEST") return `${CLAIM_TEXT.en.sample.label}\n\n${reviewLetter(checked)}`;
  if (plan.kind === "PAPER_REQUEST") return `${CLAIM_TEXT.en.sample.label}\n\n${paperRequestLetter(plan, checked)}`;
  return `${label}\n\n${writeExplanation(checked, language, label)}`;
}

/** Fixed answers to the three example questions. The third is the clause question. */
export function sampleAnswer(id: SampleId, checked: Checked, question: string, language: Language): string | null {
  const text = CLAIM_TEXT[language];
  return question === text.ask.examples[2] ? text.sample.clauseMeaning[id] : fixedAnswer(checked, question, language);
}
