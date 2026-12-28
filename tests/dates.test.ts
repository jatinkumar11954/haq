import { describe, expect, it } from "vitest";
import { addDays, addMonths, completedMonths, datesInText, isIsoDate, isWithinGracePeriod } from "@/lib/rules/dates";

describe("completedMonths", () => {
  it.each([
    ["2023-03-10", "2026-10-04", 42],
    ["2024-01-15", "2026-01-14", 23],
    ["2024-01-15", "2026-01-15", 24],
    ["2024-01-15", "2026-01-16", 24],
    ["2024-01-31", "2024-02-28", 0],
    ["2024-01-31", "2024-02-29", 1],
    ["2023-01-31", "2023-02-28", 1],
    ["2024-02-29", "2025-02-27", 11],
    ["2024-02-29", "2025-02-28", 12],
    ["2025-12-31", "2026-01-01", 0],
    ["2026-05-05", "2026-05-05", 0],
  ])("%s to %s is %i", (start, end, months) => expect(completedMonths(start, end)).toBe(months));
});

it("adds months across years and short months", () => {
  expect(addMonths("2023-03-10", 24)).toBe("2025-03-10");
  expect(addMonths("2023-12-31", 2)).toBe("2024-02-29");
  expect(addMonths("2023-11-30", 1)).toBe("2023-12-30");
});

describe("addDays and renewal grace period boundaries", () => {
  it("handles leap days and year crossings cleanly", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2023-02-28", 1)).toBe("2023-03-01");
    expect(addDays("2025-12-20", 30)).toBe("2026-01-19");
  });

  it("checks the day before, at, and after a 30-day grace limit", () => {
    // Due 10 March 2025 + 30 days = 9 April 2025
    expect(isWithinGracePeriod("2025-03-10", "2025-03-09", 30)).toBe(true);
    expect(isWithinGracePeriod("2025-03-10", "2025-03-10", 30)).toBe(true);
    expect(isWithinGracePeriod("2025-03-10", "2025-04-08", 30)).toBe(true);
    expect(isWithinGracePeriod("2025-03-10", "2025-04-09", 30)).toBe(true);
    expect(isWithinGracePeriod("2025-03-10", "2025-04-10", 30)).toBe(false);
    expect(isWithinGracePeriod("2025-03-10", "2025-03-11", 0)).toBe(false);
  });
});

it("rejects impossible dates", () => {
  expect(isIsoDate("2024-02-29")).toBe(true);
  for (const bad of ["2023-02-29", "2023-13-01", "2023-04-31", "10-03-2023", ""]) expect(isIsoDate(bad)).toBe(false);
});

it("reads dates as printed in Indian papers (English, Hindi and Telugu)", () => {
  expect(datesInText("First policy start date 10 March 2023")).toEqual(["2023-03-10"]);
  expect(datesInText("10th Mar, 2023")).toEqual(["2023-03-10"]);
  expect(datesInText("10-Mar-23")).toEqual(["2023-03-10"]);
  expect(datesInText("March 10, 2023")).toEqual(["2023-03-10"]);
  expect(datesInText("04/10/2026")).toEqual(["2026-10-04"]);
  expect(datesInText("Renewed 10 March 2024, 10 March 2025 and 10 March 2026.")).toEqual(["2024-03-10", "2025-03-10", "2026-03-10"]);
  for (const text of ["10/Mar/2023", "10.Mar.2023", "2023/03/10", "10 / 03 / 2023", "10–03–2023", "10\u201103\u20112023"]) {
    expect(datesInText(text), text).toEqual(["2023-03-10"]);
  }
  // Hindi month names & Devanagari digits
  expect(datesInText("पहली पॉलिसी 10 मार्च 2023 से शुरू हुई")).toEqual(["2023-03-10"]);
  expect(datesInText("लीप दिन 29 फरवरी 2024 और 29 फ़रवरी 2024")).toEqual(["2024-02-29", "2024-02-29"]);
  expect(datesInText("भर्ती तारीख ४ अक्टूबर २०२६")).toEqual(["2026-10-04"]);
  expect(datesInText("अक्टूबर 4, 2026")).toEqual(["2026-10-04"]);
  // Telugu month names & Telugu digits
  expect(datesInText("మొదటి పాలసీ 10 మార్చి 2023 నుండి")).toEqual(["2023-03-10"]);
  expect(datesInText("అడ్మిషన్ తేదీ 4 అక్టోబర్ 2026 మరియు 15 జనవరి 2026")).toEqual(["2026-10-04", "2026-01-15"]);
  expect(datesInText("తేదీ ౧౦ మార్చి ౨౦౨౩")).toEqual(["2023-03-10"]);
  expect(datesInText("డిసెంబరు 31, 2025")).toEqual(["2025-12-31"]);

  expect(datesInText("Clause 4.2(b): 24-month wait")).toEqual([]);
});
