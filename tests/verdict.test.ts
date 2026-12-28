import { describe, expect, it } from "vitest";
import type { FactName } from "@/lib/facts";
import { decide } from "@/lib/rules/verdict";
import { case1Facts, failed, proven } from "./helpers";

const firstYear = { policyStart: proven("2026-01-15"), renewalDates: failed("MISSING"), admissionDate: proven("2026-11-12") };

describe("waiting-period verdict", () => {
  it("finds the rejection wrong when the wait is over", () => {
    expect(decide(case1Facts())).toMatchObject({ verdict: "LOOKS_WRONG", basis: "WAIT_COMPLETED", completedMonths: 42, requiredMonths: 24, failures: [] });
  });

  it.each([
    ["2025-03-09", "LOOKS_VALID"],
    ["2025-03-10", "LOOKS_WRONG"],
    ["2025-03-11", "LOOKS_WRONG"],
  ])("around the last day of the wait, admission %s gives %s", (date, verdict) => {
    const renewalDates = proven("2024-03-10,2025-03-10");
    expect(decide(case1Facts({ admissionDate: proven(date), renewalDates })).verdict).toBe(verdict);
  });

  it("agrees with the insurer when the wait is unfinished and no exception applies", () => {
    expect(decide(case1Facts(firstYear))).toMatchObject({ verdict: "LOOKS_VALID", completedMonths: 9, waitEnds: "2028-01-15" });
  });

  it("applies the accident exception", () => {
    expect(decide(case1Facts({ ...firstYear, accidentStatus: proven("yes") }))).toMatchObject({ verdict: "LOOKS_WRONG", basis: "ACCIDENT_EXCEPTION" });
  });
});

describe("failed key facts always need more papers", () => {
  const cases: [FactName, string][] = [
    ["insurerReason", "REJECTION_LETTER"],
    ["insurerClause", "REJECTION_LETTER"],
    ["policyClause", "POLICY"],
    ["requiredMonths", "POLICY"],
    ["policyStart", "POLICY"],
    ["continuousCover", "RENEWAL_PROOF"],
    ["admissionDate", "HOSPITAL_NOTE"],
  ];
  const reasons = ["MISSING", "UNREADABLE", "CONFLICTING", "NOT_PROVEN", "BLACKED_OUT"] as const;
  for (const [fact, paper] of cases) {
    it.each(reasons)(`${fact} %s`, (reason) => {
      const result = decide(case1Facts({ [fact]: failed(reason) }));
      expect(result.verdict).toBe("NEED_MORE_PAPERS");
      expect(result.failures).toEqual([{ fact, reason, papers: [paper], page: null }]);
    });
  }

  it("accident status, when the clause has an accident exception", () => {
    const result = decide(case1Facts({ ...firstYear, accidentStatus: failed("MISSING") }));
    expect(result.verdict).toBe("NEED_MORE_PAPERS");
    expect(result.failures).toEqual([{ fact: "accidentStatus", reason: "MISSING", papers: ["HOSPITAL_NOTE"], page: null }]);
  });

  it("a renewal gap", () => {
    const late = decide(case1Facts({ renewalDates: proven("2024-03-10,2025-06-10,2026-03-10") }));
    expect(late.failures).toMatchObject([{ fact: "renewalDates", reason: "CONFLICTING", papers: ["RENEWAL_PROOF"] }]);
    const lapsed = decide(case1Facts({ renewalDates: proven("2024-03-10,2025-03-10") }));
    expect(lapsed.failures).toMatchObject([{ fact: "renewalDates", reason: "MISSING" }]);
    const unproven = decide(case1Facts({ renewalDates: failed("NOT_PROVEN") }));
    expect(unproven.failures).toMatchObject([{ fact: "renewalDates", reason: "NOT_PROVEN" }]);
    const broken = decide(case1Facts({ continuousCover: proven("no") }));
    for (const result of [late, lapsed, unproven, broken]) expect(result.verdict).toBe("NEED_MORE_PAPERS");
  });

  it.each([
    ["paid a few days early", "2024-03-05,2025-03-08,2026-03-09", "LOOKS_WRONG"],
    ["with two receipts for one year", "2024-03-05,2024-03-10,2025-03-10", "NEED_MORE_PAPERS"],
    ["paid late", "2024-03-10,2025-03-12,2026-03-10", "NEED_MORE_PAPERS"],
    ["six months early, so the new year may start early too", "2023-09-10,2024-12-10,2025-12-10", "NEED_MORE_PAPERS"],
  ])("renewals %s", (_label, dates, verdict) => {
    expect(decide(case1Facts({ renewalDates: proven(dates) })).verdict).toBe(verdict);
  });

  it("an old first-year policy with no proof of renewal", () => {
    const oldPolicy = { renewalDates: failed("MISSING"), policyStart: proven("2023-03-10") };
    const lastDay = decide(case1Facts({ ...oldPolicy, admissionDate: proven("2024-03-09") }));
    expect(lastDay.verdict).toBe("LOOKS_VALID");
    for (const date of ["2024-03-10", "2026-10-04"]) {
      const result = decide(case1Facts({ ...oldPolicy, admissionDate: proven(date) }));
      expect(result.failures).toMatchObject([{ fact: "renewalDates", reason: "MISSING", papers: ["RENEWAL_PROOF"] }]);
    }
  });

  it("several failures are all reported", () => {
    const result = decide(case1Facts({ policyStart: failed("UNREADABLE"), admissionDate: failed("MISSING") }));
    expect(result.failures.map((f) => f.fact)).toEqual(["policyStart", "admissionDate"]);
  });

  it("the letter and policy name different clauses", () => {
    expect(decide(case1Facts({ insurerClause: proven("4.2(a)") })).failures).toMatchObject([{ fact: "policyClause", reason: "CONFLICTING" }]);
    expect(decide(case1Facts({ insurerClause: proven("Clause 4.2 (B)") })).verdict).toBe("LOOKS_WRONG");
  });

  it("admission before the policy started", () => {
    expect(decide(case1Facts({ admissionDate: proven("2023-03-09") })).failures).toMatchObject([{ fact: "admissionDate", reason: "CONFLICTING" }]);
  });

  it("a rejection reason Haq cannot check", () => {
    expect(decide(case1Facts({ insurerReason: proven("other") })).failures).toMatchObject([{ reason: "NOT_SUPPORTED" }]);
  });
});

describe("pre-existing disease clause", () => {
  const preExisting = {
    ...firstYear,
    clauseKind: proven("pre_existing"),
    accidentException: proven("no"),
    accidentStatus: failed("MISSING"),
    conditionCovered: failed("MISSING"),
    requiredMonths: proven("36"),
    lookBackMonths: proven("36"),
  };
  const papers = ["INSURER_RECORD", "FIRST_DIAGNOSIS_RECORD", "PROPOSAL_FORM"];

  it("needs papers when no page proves the first diagnosis", () => {
    const result = decide(case1Facts(preExisting));
    expect(result).toMatchObject({ verdict: "NEED_MORE_PAPERS", completedMonths: 9, failures: [{ fact: "firstDiagnosis", reason: "MISSING", papers }] });
  });

  // The policy started on 15 January 2026, so the 36-month window opens on 15 January 2023.
  it.each([
    ["2023-01-14", "NEED_MORE_PAPERS"],
    ["2023-01-15", "LOOKS_VALID"],
    ["2026-01-14", "LOOKS_VALID"],
    ["2026-01-15", "NEED_MORE_PAPERS"],
  ])("first diagnosis on %s gives %s", (date, verdict) => {
    expect(decide(case1Facts({ ...preExisting, firstDiagnosis: proven(date) })).verdict).toBe(verdict);
  });

  it("is wrong once the wait is over, whatever the diagnosis date", () => {
    const covered = { policyStart: proven("2023-11-12"), renewalDates: proven("2024-11-12,2025-11-12,2026-11-12") };
    expect(decide(case1Facts({ ...preExisting, ...covered })).verdict).toBe("LOOKS_WRONG");
  });
});
