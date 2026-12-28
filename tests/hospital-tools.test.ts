import { describe, expect, it } from "vitest";
import { AWARENESS_TEXT } from "@/lib/awareness-text";
import { simulateRenewalGrace, simulateRoomRent, simulateWaitingPeriod } from "@/lib/hospital-tools";
import { HOSPITAL_TOOLS_TEXT } from "@/lib/hospital-tools-text";
import { LANGUAGES } from "@/lib/i18n";

describe("hospital room-rent simulator", () => {
  const base = {
    sumInsuredRupees: 500_000,
    limitPercent: 1,
    stayDays: 3,
    reducedChargesRupees: 200_000,
    exemptChargesRupees: 60_000,
  };

  it("charges zero room deduction one rupee below and exactly at the daily limit", () => {
    const below = simulateRoomRent({ ...base, roomRentRupees: 4999 })!;
    expect(below.isOverLimit).toBe(false);
    expect(below.familyPaise).toBe(0);
    expect(below.roomSwitchSavingsPaise).toBe(0);

    const atLimit = simulateRoomRent({ ...base, roomRentRupees: 5000 })!;
    expect(atLimit.isOverLimit).toBe(false);
    expect(atLimit.familyPaise).toBe(0);
    expect(atLimit.roomSwitchSavingsPaise).toBe(0);
  });

  it("applies proportionate deduction one rupee above the limit and matches Case 4 (₹84,000)", () => {
    const justOver = simulateRoomRent({ ...base, roomRentRupees: 5001 })!;
    expect(justOver.isOverLimit).toBe(true);
    expect(justOver.familyPaise).toBeGreaterThan(0);

    const case4 = simulateRoomRent({ ...base, roomRentRupees: 8000 })!;
    expect(case4.limitPerDayPaise).toBe(500_000);
    expect(case4.roomDifferencePaise).toBe(900_000);
    expect(case4.reducedDifferencePaise).toBe(7_500_000);
    expect(case4.familyPaise).toBe(8_400_000);
    expect(case4.insurerPaise).toBe(20_000_000);
    expect(case4.roomSwitchSavingsPaise).toBe(8_400_000);
  });

  it("adds amount above sum insured to family share", () => {
    const highBill = simulateRoomRent({ ...base, roomRentRupees: 5000, reducedChargesRupees: 450_000 })!;
    expect(highBill.overSumInsuredPaise).toBe(2_500_000);
    expect(highBill.familyPaise).toBe(2_500_000);
  });
});

describe("hospital waiting-period calculator", () => {
  it("tests the day before, day of, and day after a 24-month waiting period", () => {
    expect(simulateWaitingPeriod("2024-03-10", "2026-03-09", 24)).toEqual({
      completed: 23,
      required: 24,
      waitEnds: "2026-03-10",
      isComplete: false,
    });
    expect(simulateWaitingPeriod("2024-03-10", "2026-03-10", 24)).toEqual({
      completed: 24,
      required: 24,
      waitEnds: "2026-03-10",
      isComplete: true,
    });
    expect(simulateWaitingPeriod("2024-03-10", "2026-03-11", 24)).toEqual({
      completed: 24,
      required: 24,
      waitEnds: "2026-03-10",
      isComplete: true,
    });
  });

  it("rejects admission before policy start", () => {
    expect(simulateWaitingPeriod("2026-03-10", "2026-03-09", 24)).toBeNull();
  });

  it("checks renewal grace period on the day before, day of, and day after expiry", () => {
    expect(simulateRenewalGrace("2025-03-10", "2025-04-08", 30)?.isContinuous).toBe(true);
    expect(simulateRenewalGrace("2025-03-10", "2025-04-09", 30)?.isContinuous).toBe(true);
    expect(simulateRenewalGrace("2025-03-10", "2025-04-10", 30)?.isContinuous).toBe(false);
    expect(simulateRenewalGrace("2025-03-10", "2025-03-25", 15)?.isContinuous).toBe(true);
    expect(simulateRenewalGrace("2025-03-10", "2025-03-26", 15)?.isContinuous).toBe(false);
  });
});

describe("trilingual awareness and hospital tools copy", () => {
  it.each(LANGUAGES)("provides complete awareness and tools copy in $name", ({ code }) => {
    expect(AWARENESS_TEXT[code].cards).toHaveLength(4);
    expect(AWARENESS_TEXT[code].stages("a", "b", "0.90")).toHaveLength(4);
    expect(HOSPITAL_TOOLS_TEXT[code].sectionTitle.trim().length).toBeGreaterThan(0);
    expect(HOSPITAL_TOOLS_TEXT[code].roomSim.title.trim().length).toBeGreaterThan(0);
    expect(HOSPITAL_TOOLS_TEXT[code].waitSim.title.trim().length).toBeGreaterThan(0);
    expect(HOSPITAL_TOOLS_TEXT[code].corePanel.title.trim().length).toBeGreaterThan(0);
  });
});
