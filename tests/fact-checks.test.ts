import { describe, expect, it } from "vitest";
import { VALUE_IS_IN_QUOTE } from "@/lib/server/fact-checks";
import { tidyValue } from "@/lib/server/tidy-value";
import { CASE_1_READING } from "./case1-reading";

const stayDays = (value: string, quote: string) => VALUE_IS_IN_QUOTE.stayDays(value, quote, CASE_1_READING);
const months = (value: string, quote: string) => VALUE_IS_IN_QUOTE.lookBackMonths(value, quote, CASE_1_READING);

describe("tidyValue", () => {
  it("never turns a wrong value into a right one", () => {
    expect(tidyValue("roomRent", "8.000")).toBe("8.000");
    expect(tidyValue("roomRent", "about 8,000")).toBe("about 8000");
    expect(tidyValue("requiredMonths", "2 years")).toBe("2 years");
    expect(tidyValue("requiredMonths", "24 months or 36 months")).toBe("24 months or 36 months");
    expect(tidyValue("roomLimit", "1% or 5000")).toBe("1% or 5000");
  });
});

describe("numbers beside their unit", () => {
  it("accepts common printed forms in English, Hindi, and Telugu", () => {
    for (const quote of ["48 months", "forty-eight (48) months", "48 consecutive months", "48–month", "48 महीने", "४८ माह", "48 నెలలు", "౪౮ నెలల"]) {
      expect(months("48", quote), quote).toBe(true);
    }
    for (const quote of ["3 days", "03 days", "No. of days: 3", "3 nights", "3 दिन", "३ रात", "3 రోజులు", "౩ రాత్రులు"]) {
      expect(stayDays("3", quote), quote).toBe(true);
    }
  });

  it("refuses another number", () => {
    expect(months("8", "48 months")).toBe(false);
    expect(months("48", "48 hours or 24 months")).toBe(false);
    for (const quote of ["13 days", "days: 30", "days: 3.5", "3 rooms"]) expect(stayDays("3", quote), quote).toBe(false);
  });
});
