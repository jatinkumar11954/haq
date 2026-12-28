import { describe, expect, it } from "vitest";
import { SAVED_FACTS } from "@/lib/demo/saved-facts";
import { summarizeProof } from "@/lib/proof-meter";
import { decide } from "@/lib/rules/verdict";

describe("summarizeProof", () => {
  it("counts 12 checked and 12 proven for the wrong-rejection sample", () => {
    const facts = SAVED_FACTS.wrong;
    const summary = summarizeProof({ facts, decision: decide(facts) });
    expect(summary.checked).toBe(12);
    expect(summary.proven).toBe(12);
    expect(summary.failed).toEqual([]);
  });

  it("counts 11 checked and 11 proven for the valid-rejection sample", () => {
    const facts = SAVED_FACTS.valid;
    const summary = summarizeProof({ facts, decision: decide(facts) });
    expect(summary.checked).toBe(11);
    expect(summary.proven).toBe(11);
    expect(summary.failed).toEqual([]);
  });

  it("counts 12 checked, 11 proven and names firstDiagnosis for the missing-papers sample", () => {
    const facts = SAVED_FACTS.papers;
    const summary = summarizeProof({ facts, decision: decide(facts) });
    expect(summary.checked).toBe(12);
    expect(summary.proven).toBe(11);
    expect(summary.failed.map((failure) => failure.fact)).toEqual(["firstDiagnosis"]);
  });

  it("counts 12 checked and 12 proven for the room-rent sample (including bill lines)", () => {
    const facts = SAVED_FACTS.cost;
    const summary = summarizeProof({ facts, decision: decide(facts) });
    expect(summary.checked).toBe(12);
    expect(summary.proven).toBe(12);
    expect(summary.failed).toEqual([]);
  });

  it("never drops failed facts when key dates are missing or blacked out", () => {
    const facts = {
      ...SAVED_FACTS.wrong,
      policyStart: { state: "BLACKED_OUT" as const, value: null, page: 2, quote: null },
      admissionDate: { state: "MISSING" as const, value: null, page: null, quote: null },
    };
    const summary = summarizeProof({ facts, decision: decide(facts) });
    expect(summary.failed.map((failure) => failure.fact)).toEqual(["policyStart", "admissionDate"]);
    expect(summary.checked).toBe(summary.proven + 2);
  });
});
