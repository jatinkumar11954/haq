/** Calendar dates as YYYY-MM-DD strings, which also sort correctly as text. */

const pad = (n: number) => String(n).padStart(2, "0");

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isIsoDate(text: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

/** Adds months. A date such as 31 January moves to the last day of a shorter month. */
export function addMonths(iso: string, months: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const index = year * 12 + (month - 1) + months;
  const newYear = Math.floor(index / 12);
  const newMonth = (index % 12) + 1;
  return `${newYear}-${pad(newMonth)}-${pad(Math.min(day, daysInMonth(newYear, newMonth)))}`;
}

/** Whole months from start to end. The exact anniversary date counts as completed. */
export function completedMonths(start: string, end: string): number {
  const [startYear, startMonth] = start.split("-").map(Number);
  const [endYear, endMonth] = end.split("-").map(Number);
  const months = (endYear - startYear) * 12 + (endMonth - startMonth);
  return addMonths(start, months) <= end ? months : months - 1;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Finds dates written in Indian papers: 10 March 2023, March 10, 2023, 10/03/2023 or 2023-03-10. */
export function datesInText(printed: string): string[] {
  const text = printed.replace(/[\u2010-\u2015]/g, "-");
  const found: string[] = [];
  const add = (year: string, month: number, day: string) => {
    const iso = `${year.length === 2 ? `20${year}` : year}-${pad(month)}-${pad(Number(day))}`;
    if (isIsoDate(iso)) found.push(iso);
  };
  const monthNumber = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;
  const names = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";

  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?[\\s./-]+${names}[\\s.,/-]+(\\d{4}|\\d{2})\\b`, "gi"))) {
    add(m[3], monthNumber(m[2]), m[1]);
  }
  for (const m of text.matchAll(new RegExp(`\\b${names}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, "gi"))) {
    add(m[3], monthNumber(m[1]), m[2]);
  }
  for (const m of text.matchAll(/\b(\d{1,2})\s?[/.-]\s?(\d{1,2})\s?[/.-]\s?(\d{4}|\d{2})\b/g)) add(m[3], Number(m[2]), m[1]);
  for (const m of text.matchAll(/\b(\d{4})[/.-](\d{2})[/.-](\d{2})\b/g)) add(m[1], Number(m[2]), m[3]);
  return found;
}
