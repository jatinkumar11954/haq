import { formatMoney, formatPercent, type ClaimText } from "./claim-text";
import type { Cost } from "./facts";
import type { Language } from "./i18n";

export type CostRow = { label: string; amount: string; isFamilyShare?: boolean };

/** The limit, the charge and each step of the family's share, ready to show or copy. */
export function costRows({ limitPerDay, rentPerDay, share }: Cost, text: ClaimText["cost"], language: Language): CostRow[] {
  const money = (paise: number) => formatMoney(paise, language);
  const limits = [
    { label: text.limit, amount: money(limitPerDay) },
    { label: text.rent, amount: money(rentPerDay) },
  ];
  if (!share) return limits;

  const reducedLabel = text.reduced(money(share.reducedCharges), formatPercent(limitPerDay, rentPerDay, language));
  const deductions = [
    { label: text.room(share.days), amount: money(share.roomDifference) },
    { label: reducedLabel, amount: money(share.reducedDifference) },
  ];
  return [
    ...limits,
    ...(share.roomDifference > 0 ? deductions : []),
    ...(share.overSumInsured > 0 ? [{ label: text.overSumInsured, amount: money(share.overSumInsured) }] : []),
    { label: text.family, amount: money(share.family), isFamilyShare: true },
    { label: text.insurer, amount: money(share.insurer) },
    { label: text.total, amount: money(share.total) },
  ];
}
