/** All sums are whole paise, so nothing is lost to rounding inside a calculation. */

export function toPaise(rupees: string): number | null {
  const match = /^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(rupees);
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}

/** Reads a per-cent value such as "1%" or "1.5%" as hundredths of one per cent. */
export function toPercentHundredths(value: string): number | null {
  const match = /^(\d{1,3}(?:\.\d{1,2})?)%$/.exec(value);
  const hundredths = match && toPaise(match[1]);
  return hundredths && hundredths <= 10_000 ? hundredths : null;
}

/** amount x part / whole, rounded to the nearest paisa. BigInt keeps very large bills exact. */
export function proportion(amount: number, part: number, whole: number): number {
  return Number((BigInt(amount) * BigInt(part) * 2n + BigInt(whole)) / (BigInt(whole) * 2n));
}

/** Every number printed in the text, with Indian commas removed: "Rs 1,20,000" gives 120000. */
export function numbersInText(text: string): string[] {
  return [...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(([number]) => String(Number(number.replace(/,/g, ""))));
}
