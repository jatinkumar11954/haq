import { CLAIM_TEXT, formatMoney } from "./claim-text";
import { explain } from "./explain";
import type { Checked, FactName } from "./facts";
import type { Language } from "./i18n";
import { whatWouldHelp } from "./needed";
import { planReply } from "./rules/reply";

/** What the clause that decided this claim means, or null if Haq has no fixed sentence for it. */
function clauseMeaning({ facts, decision }: Checked, language: Language): string | null {
  const words = CLAIM_TEXT[language].clauseMeans;
  const proven = (name: FactName) => (facts[name].state === "PROVEN" ? facts[name].value : null);
  if (decision.cost) {
    const limit = words.roomLimit(formatMoney(decision.cost.limitPerDay, language));
    return proven("deductionClause") ? `${limit} ${words.otherCharges}` : limit;
  }
  const months = proven("requiredMonths");
  if (!months || !proven("policyClause")) return null;
  const accidents = proven("accidentException") === "yes" ? [words.notForAccidents] : [];
  if (proven("clauseKind") === "listed_condition") return [words.listed(months), ...accidents].join(" ");
  if (proven("clauseKind") !== "pre_existing") return null;
  const lookBack = proven("lookBackMonths");
  return [words.preExisting(months), ...(lookBack ? [words.lookBack(lookBack)] : []), ...accidents].join(" ");
}

/**
 * Answers the three example questions from fixed sentences and proven facts. They need no AI, so they are instant and
 * private, and a fluent speaker can check the wording once for every family. Any other question gives null.
 */
export function fixedAnswer(checked: Checked, question: string, language: Language): string | null {
  const text = CLAIM_TEXT[language];
  const { decision } = checked;
  const [why, next, clause] = text.ask.examples;
  const explanation = explain(checked, language);

  if (question === why) {
    if (decision.basis !== "FACTS_MISSING") return explanation.join(" ");
    return [explanation[0], ...decision.failures.map(({ fact, reason }) => `${text.factNames[fact]}: ${text.reasons[reason]}`)].join(" ");
  }
  if (question === next) {
    const { kind } = planReply(decision);
    const steps = decision.failures.map((failure) => whatWouldHelp(failure, language) ?? text.reasons[failure.reason]);
    const cheaperRoom = decision.cost?.otherRoomPerDay ? explanation.slice(-1) : [];
    return [...cheaperRoom, ...(kind === "NONE" ? [] : [text.sample.next[kind]]), ...new Set(steps)].join(" ");
  }
  return question === clause ? clauseMeaning(checked, language) : null;
}
