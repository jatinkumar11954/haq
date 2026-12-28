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

/** Adds whole calendar days using UTC so timezones and daylight saving never shift a day. */
export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

/** True when a renewal paid on or after dueIso still falls inside the policy's grace period (inclusive). */
export function isWithinGracePeriod(dueIso: string, paidIso: string, graceDays: number): boolean {
  if (!isIsoDate(dueIso) || !isIsoDate(paidIso) || graceDays < 0 || !Number.isInteger(graceDays)) return false;
  if (paidIso <= dueIso) return true;
  return paidIso <= addDays(dueIso, graceDays);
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

const REGIONAL_MONTHS: Record<string, number> = {
  // Hindi (Devanagari)
  "जनवरी": 1,
  "फ़रवरी": 2,
  "फरवरी": 2,
  "मार्च": 3,
  "अप्रैल": 4,
  "मई": 5,
  "जून": 6,
  "जुलाई": 7,
  "अगस्त": 8,
  "सितंबर": 9,
  "सितम्बर": 9,
  "अक्टूबर": 10,
  "अक्तूबर": 10,
  "नवंबर": 11,
  "नवम्बर": 11,
  "दिसंबर": 12,
  "दिसम्बर": 12,
  // Telugu
  "జనవరి": 1,
  "ఫిబ్రవరి": 2,
  "మార్చి": 3,
  "మార్చ్": 3,
  "ఏప్రిల్": 4,
  "మే": 5,
  "జూన్": 6,
  "జులై": 7,
  "జూలై": 7,
  "ఆగస్టు": 8,
  "ఆగస్ట్": 8,
  "సెప్టెంబర్": 9,
  "సెప్టెంబరు": 9,
  "అక్టోబర్": 10,
  "అక్టోబరు": 10,
  "నవంబర్": 11,
  "నవంబరు": 11,
  "డిసెంబర్": 12,
  "డిసెంబరు": 12,
};

const REGIONAL_PATTERN = Object.keys(REGIONAL_MONTHS)
  .sort((a, b) => b.length - a.length)
  .join("|");

function normalizeIndicDigits(input: string): string {
  return input
    .replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[\u0C66-\u0C6F]/g, (d) => String(d.charCodeAt(0) - 0x0c66));
}

/** Finds dates written in Indian papers (English, Hindi & Telugu): 10 March 2023, 10 मार्च 2023, 10 మార్చి 2023, 10/03/2023 or 2023-03-10. */
export function datesInText(printed: string): string[] {
  const text = normalizeIndicDigits(printed).replace(/[\u2010-\u2015]/g, "-");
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
  for (const m of text.matchAll(new RegExp(`(?:^|[^\\d])(\\d{1,2})[\\s./-]+(${REGIONAL_PATTERN})[\\s.,/-]+(\\d{4}|\\d{2})(?=[^\\d]|$)`, "gu"))) {
    add(m[3], REGIONAL_MONTHS[m[2]], m[1]);
  }
  for (const m of text.matchAll(new RegExp(`(${REGIONAL_PATTERN})[\\s.,/-]+(\\d{1,2})(?:,|\\s)+(\\d{4})(?=[^\\d]|$)`, "gu"))) {
    add(m[3], REGIONAL_MONTHS[m[1]], m[2]);
  }
  for (const m of text.matchAll(/\b(\d{1,2})\s?[/.-]\s?(\d{1,2})\s?[/.-]\s?(\d{4}|\d{2})\b/g)) add(m[3], Number(m[2]), m[1]);
  for (const m of text.matchAll(/\b(\d{4})[/.-](\d{2})[/.-](\d{2})\b/g)) add(m[1], Number(m[2]), m[3]);
  return found;
}
