import { describe, expect, it } from "vitest";
import type { Facts } from "@/lib/facts";
import { proportion, toPaise, toPercentHundredths } from "@/lib/rules/money";
import { decide } from "@/lib/rules/verdict";
import { billLine, case4Facts, failed, proven } from "./helpers";

const RUPEE = 100;

describe("money", () => {
  it("reads rupees as whole paise", () => {
    expect(["5000", "5000.5", "0.05"].map(toPaise)).toEqual([500_000, 500_050, 5]);
    expect(["", "-1", "5,000", "1e9", "1.234"].map(toPaise)).toEqual([null, null, null, null, null]);
  });

  it("reads per cents", () => {
    expect(["1%", "1.5%", "100%"].map(toPercentHundredths)).toEqual([100, 150, 10_000]);
    expect(["0%", "101%", "1"].map(toPercentHundredths)).toEqual([null, null, null]);
  });

  it("rounds to the nearest paisa and stays exact for very large bills", () => {
    expect(proportion(100, 1, 3)).toBe(33);
    expect(proportion(200, 1, 3)).toBe(67);
    expect(proportion(9_999_999_999, 10_000_001, 10_000_002)).toBe(9_999_998_999);
  });
});

/** The Case 4 bill with a different room rent, keeping every total consistent. */
function withRoomRent(rent: number, changes: Partial<Facts> = {}) {
  const [, ...others] = case4Facts().billLines;
  return decide(
    case4Facts({
      roomRent: proven(String(rent)),
      billTotal: proven(String(260_000 + rent * 3)),
      billLines: [billLine("room", String(rent * 3)), ...others],
      ...changes,
    }),
  );
}

describe("room rent share", () => {
  it("gives Rs 84,000 for Case 4 without a letter", () => {
    const { verdict, check, cost } = decide(case4Facts());
    expect({ verdict, check }).toEqual({ verdict: "COST_WARNING", check: "ROOM_RENT" });
    expect(cost?.share).toMatchObject({ roomDifference: 9_000 * RUPEE, reducedDifference: 75_000 * RUPEE, family: 84_000 * RUPEE });
    expect(cost?.otherRoomPerDay).toBe(5_000 * RUPEE);
  });

  it.each([
    [4_999, "ROOM_WITHIN_LIMIT", undefined],
    [5_000, "ROOM_WITHIN_LIMIT", undefined],
    // Rs 1 x 3 days, plus 2,00,000 - 2,00,000 x 5000 / 5001 = 39.99
    [5_001, "ROOM_OVER_LIMIT", 4_299],
  ])("rent of Rs %i gives %s", (rent, basis, family) => {
    const { basis: actual, cost } = withRoomRent(rent);
    expect(actual).toBe(basis);
    expect(cost?.share?.family).toBe(family);
  });

  it("accepts a fixed rupee limit", () => {
    expect(decide(case4Facts({ roomLimit: proven("5000") })).cost?.share?.family).toBe(84_000 * RUPEE);
  });

  it("adds the amount above the sum insured", () => {
    const share = decide(case4Facts({ sumInsured: proven("150000"), roomLimit: proven("5000") })).cost?.share;
    expect(share).toMatchObject({ overSumInsured: 50_000 * RUPEE, insurer: 150_000 * RUPEE, family: 134_000 * RUPEE });
  });

  it("still warns when only the sum insured is exceeded", () => {
    const result = withRoomRent(5_000, { sumInsured: proven("250000"), roomLimit: proven("5000") });
    expect(result).toMatchObject({ basis: "OVER_SUM_INSURED", cost: { share: { roomDifference: 0, family: 25_000 * RUPEE } } });
  });

  it("does not call a room fine while a co-payment is unanswered", () => {
    expect(withRoomRent(5_000, { coPayment: proven("10%") }).failures).toMatchObject([{ fact: "coPayment", reason: "NOT_SUPPORTED" }]);
  });

  it.each(["sumInsured", "billTotal"] as const)("does not call a room fine while %s is unclear", (name) => {
    const changes = { roomLimit: proven("5000"), [name]: failed("UNREADABLE") };
    expect(withRoomRent(5_000, changes)).toMatchObject({ verdict: "NEED_MORE_PAPERS", failures: [{ fact: name, reason: "UNREADABLE" }] });
  });

  it("does not suggest another room that is also over the limit", () => {
    expect(decide(case4Facts({ otherRoomRent: proven("5001") })).cost?.otherRoomPerDay).toBeNull();
  });
});

describe("failed cost facts always need more papers", () => {
  const keyFacts = ["sumInsured", "roomClause", "roomLimit", "deductionClause", "reducedCharges", "roomRent", "stayDays", "billTotal"] as const;
  it.each(keyFacts)("%s", (name) => {
    for (const reason of ["MISSING", "UNREADABLE", "NOT_PROVEN"] as const) {
      const result = decide(case4Facts({ [name]: failed(reason) }));
      expect(result.verdict).toBe("NEED_MORE_PAPERS");
      expect(result.failures).toMatchObject([{ fact: name, reason }]);
    }
  });

  it.each<[string, Partial<Facts>, object]>([
    ["a bill that does not add up", { billTotal: proven("290000") }, { fact: "billTotal", reason: "CONFLICTING" }],
    ["days that do not match the room charge", { stayDays: proven("4") }, { fact: "billTotal", reason: "CONFLICTING" }],
    ["no bill lines", { billLines: [] }, { fact: "billLines", reason: "MISSING" }],
    ["an unproven line", { billLines: [billLine("room", "284000", "NOT_PROVEN")] }, { fact: "billLines", reason: "NOT_PROVEN" }],
    ["a line mixing charges", { billLines: [billLine("room", "24000"), billLine("unclear", "260000")] }, { fact: "billLines", reason: "UNCLEAR_SPLIT" }],
    ["a co-payment", { coPayment: proven("10%") }, { fact: "coPayment", reason: "NOT_SUPPORTED" }],
    ["an unreadable co-payment", { coPayment: failed("UNREADABLE") }, { fact: "coPayment", reason: "UNREADABLE" }],
    ["a limit Haq cannot work out", { roomLimit: proven("other") }, { fact: "roomLimit", reason: "NOT_SUPPORTED" }],
  ])("%s", (_name, changes, failure) => {
    const result = decide(case4Facts(changes));
    expect(result).toMatchObject({ verdict: "NEED_MORE_PAPERS", cost: null });
    expect(result.failures).toMatchObject([failure]);
  });
});
