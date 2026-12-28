import { describe, expect, it } from "vitest";
import { CLAIM_TEXT } from "@/lib/claim-text";
import { fixedAnswer } from "@/lib/fixed-answers";
import { LANGUAGES } from "@/lib/i18n";
import { decide } from "@/lib/rules/verdict";
import { case1Facts, case4Facts, failed, proven } from "./helpers";

const claims = {
  "a wrong rejection": case1Facts(),
  "a valid rejection": case1Facts({ policyStart: proven("2026-01-15"), renewalDates: failed("MISSING"), admissionDate: proven("2026-11-12") }),
  "a missing paper": case1Facts({ admissionDate: failed("MISSING") }),
  "an unreadable page": case1Facts({ admissionDate: failed("UNREADABLE") }),
  "a reason Haq cannot check": case1Facts({ insurerReason: proven("other") }),
  "a costly room": case4Facts(),
  "a pre-existing disease": case1Facts({ clauseKind: proven("pre_existing"), requiredMonths: proven("36"), lookBackMonths: proven("48") }),
  "an unproven clause": case1Facts({ policyClause: failed("NOT_PROVEN") }),
};
const answer = (claim: keyof typeof claims, question: string, language: "en" | "hi" | "te") =>
  fixedAnswer({ facts: claims[claim], decision: decide(claims[claim]) }, question, language);

describe.each(LANGUAGES)("common questions in $name", ({ code }) => {
  const [why, next, clause] = CLAIM_TEXT[code].ask.examples;

  it.each(Object.keys(claims) as (keyof typeof claims)[])("always answers for %s", (claim) => {
    for (const question of [why, next]) {
      expect(answer(claim, question, code)?.trim()).toBeTruthy();
      expect(answer(claim, question, code)).not.toMatch(/undefined|null|NaN/);
    }
  });

  it("explains the clause with the claim's own proven numbers", () => {
    expect(answer("a wrong rejection", clause, code)).toContain("24");
    expect(answer("a pre-existing disease", clause, code)).toMatch(/36.*48/s);
    expect(answer("a costly room", clause, code)).toContain("5,000");
  });

  it("leaves every other question to AI", () => {
    expect(answer("an unproven clause", clause, code)).toBeNull();
    expect(answer("a wrong rejection", "Something else", code)).toBeNull();
  });
});

describe("what the answers say", () => {
  const [why, next] = CLAIM_TEXT.en.ask.examples;

  it("suggests a review only for a wrong rejection", () => {
    expect(answer("a wrong rejection", next, "en")).toContain("ask the insurer to review");
    for (const claim of ["a valid rejection", "a missing paper", "a costly room"] as const) expect(answer(claim, next, "en")).not.toContain("review");
  });

  it("names the missing paper and why it matters", () => {
    expect(answer("a missing paper", why, "en")).toContain(CLAIM_TEXT.en.factNames.admissionDate);
    expect(answer("a missing paper", next, "en")).toContain(CLAIM_TEXT.en.papers.HOSPITAL_NOTE);
  });

  it("points to the cheaper room", () => {
    expect(answer("a costly room", next, "en")).toMatch(/5,000/);
  });
});
