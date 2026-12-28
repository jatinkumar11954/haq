import { CLAIM_TEXT, formatDate, formatMoney } from "./claim-text";
import type { Checked, Fact } from "./facts";
import type { Language } from "./i18n";

/** Fills the fixed sentences for this outcome with calculated dates or money. */
export function explain({ decision, facts }: Checked, language: Language): string[] {
  const text = CLAIM_TEXT[language];
  const date = (iso: string | null) => (iso ? formatDate(iso, language) : "");
  // An unproven value may not even be a date, so it is never formatted or shown.
  const provenDate = ({ state, value }: Fact) => date(state === "PROVEN" ? value : null);
  const money = (paise: number) => formatMoney(paise, language);
  const { basis, cost } = decision;

  if (basis === "ROOM_OVER_LIMIT" || basis === "ROOM_WITHIN_LIMIT" || basis === "OVER_SUM_INSURED") {
    if (!cost) return [];
    return text.explain[basis]({
      limit: money(cost.limitPerDay),
      rent: money(cost.rentPerDay),
      family: money(cost.share?.family ?? 0),
      total: money(cost.share?.total ?? 0),
      otherRoom: cost.otherRoomPerDay === null ? null : money(cost.otherRoomPerDay),
    });
  }
  return text.explain[basis]({
    start: provenDate(facts.policyStart),
    admission: provenDate(facts.admissionDate),
    ends: date(decision.waitEnds),
    completedMonths: decision.completedMonths,
    requiredMonths: decision.requiredMonths,
  });
}
