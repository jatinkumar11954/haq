import { CLAIM_TEXT } from "./claim-text";
import { costRows } from "./cost-rows";
import { explain } from "./explain";
import type { Checked, FactName } from "./facts";
import type { Language } from "./i18n";

/** A page the family can keep. Built only from fixed wording and proven facts, without AI. */
export function writeExplanation(checked: Checked, language: Language, closingNote = CLAIM_TEXT[language].aiNote): string {
  const text = CLAIM_TEXT[language];
  const { facts, decision } = checked;
  const quote = (heading: string, clause: FactName, words: FactName) => {
    const { state, page, quote: printed } = facts[words];
    return state === "PROVEN" ? [`${heading} (${text.clause} ${facts[clause].value}, ${text.page(page ?? 0)}):\n“${printed}”`] : [];
  };
  const quotes =
    decision.check === "ROOM_RENT"
      ? [...quote(text.policySays, "roomClause", "roomClause"), ...quote(text.policySaysToo, "deductionClause", "deductionClause")]
      : [...quote(text.insurerSays, "insurerClause", "insurerReason"), ...quote(text.policySays, "policyClause", "policyClause")];
  const money = decision.cost
    ? [costRows(decision.cost, text.cost, language).map(({ label, amount }) => `${label}: ${amount}`).join("\n"), text.cost.note]
    : [];
  return [text.verdicts[decision.basis], explain(checked, language).join("\n"), ...money, ...quotes, closingNote].join("\n\n");
}
