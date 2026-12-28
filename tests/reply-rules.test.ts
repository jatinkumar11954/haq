import { describe, expect, it } from "vitest";
import { writeExplanation } from "@/lib/explanation";
import type { Facts } from "@/lib/facts";
import { LANGUAGES } from "@/lib/i18n";
import { describeFindings } from "@/lib/findings";
import { planReply } from "@/lib/rules/reply";
import { decide } from "@/lib/rules/verdict";
import { paperRequestLetter, reviewLetter } from "@/lib/server/letter-template";
import { case1Facts, case4Facts, failed, proven } from "./helpers";

const checked = (facts: Facts) => ({ facts, decision: decide(facts) });
const plan = (facts: Facts) => planReply(decide(facts));
const firstYear = { policyStart: proven("2026-01-15"), renewalDates: failed("MISSING"), admissionDate: proven("2026-11-12") };

describe("which reply each verdict allows", () => {
  it("wrong rejection: ask for a review", () => {
    expect(plan(case1Facts())).toEqual({ kind: "REVIEW_REQUEST" });
    expect(plan(case1Facts({ ...firstYear, accidentStatus: proven("yes") }))).toEqual({ kind: "REVIEW_REQUEST" });
  });

  it("valid rejection and cost check: explanation only", () => {
    expect(plan(case1Facts(firstYear))).toEqual({ kind: "EXPLANATION" });
    expect(plan(case4Facts())).toEqual({ kind: "EXPLANATION" });
  });

  it("missing papers: ask whoever holds them", () => {
    expect(plan(case1Facts({ policyStart: failed("MISSING"), admissionDate: failed("MISSING") }))).toEqual({
      kind: "PAPER_REQUEST",
      to: "INSURER",
      requests: [{ fact: "policyStart", paper: "POLICY" }],
      alsoAskHospital: ["HOSPITAL_NOTE"],
    });
    expect(plan(case1Facts({ admissionDate: failed("MISSING") }))).toMatchObject({ kind: "PAPER_REQUEST", to: "HOSPITAL", alsoAskHospital: [] });
  });

  it.each(["UNREADABLE", "NOT_PROVEN", "BLACKED_OUT", "CONFLICTING"] as const)("%s: no letter, because the paper is not missing", (reason) => {
    expect(plan(case1Facts({ admissionDate: failed(reason) }))).toEqual({ kind: "NONE" });
  });
});

describe("safe letters", () => {
  function paperLetter(facts: Facts) {
    const found = plan(facts);
    if (found.kind !== "PAPER_REQUEST") throw new Error(found.kind);
    return paperRequestLetter(found, checked(facts));
  }
  const preExisting = {
    ...firstYear,
    clauseKind: proven("pre_existing"),
    accidentException: proven("no"),
    lookBackMonths: proven("36"),
    firstDiagnosis: failed("MISSING"),
  };

  it("asks for a review with the checked dates and months", () => {
    const letter = reviewLetter(checked(case1Facts({ insurerClause: proven("Clause 4.2(b)") })));
    for (const part of ["under Clause 4.2(b)", "10 March 2023", "4 October 2026", "completed: 42", "clause: 24", "[policy number]", "[your name]"]) {
      expect(letter).toContain(part);
    }
    // The admission may be planned, and the writer may not be the patient.
    expect(letter).not.toMatch(/Clause Clause|I was admitted/);
  });

  it("asks the insurer for papers without challenging the decision", () => {
    const letter = paperLetter(case1Facts(preExisting));
    expect(letter).toContain("- any earlier consultation record you relied on\n- my proposal form with the health declarations");
    expect(letter).not.toMatch(/review|wrong|disagree|reconsider|refused/i);
    expect(plan(case1Facts(preExisting))).toMatchObject({ alsoAskHospital: ["FIRST_DIAGNOSIS_RECORD"] });
  });

  it("asks the hospital for what the note leaves out, using details it can look up", () => {
    const letter = paperLetter(case1Facts({ ...firstYear, accidentStatus: failed("MISSING") }));
    expect(letter).toContain("- a hospital note that says whether an accident caused the condition");
    expect(letter).toContain("[patient name]");
    expect(letter).not.toContain("[policy number]");
  });

  it("does not ask for a claim reference before there is a claim", () => {
    expect(paperLetter(case4Facts({ deductionClause: failed("MISSING") }))).not.toContain("claim reference");
  });
});

describe("advice given to AI", () => {
  it("does not suggest more papers when they cannot help", () => {
    const [other] = describeFindings(checked(case1Facts({ insurerReason: proven("other") }))).stillNeeded;
    expect(other.whatToDo).toContain("More papers will not help");
    const { billLines } = case4Facts();
    const mixed = describeFindings(checked(case4Facts({ billLines: billLines.map((line) => ({ ...line, kind: "unclear" as const })) })));
    expect(mixed.stillNeeded[0].whatToDo).toContain("separate lines");
  });
});

describe("explanation for the family", () => {
  it.each(LANGUAGES)("shows the cost working in $name and challenges nobody", ({ code }) => {
    const text = writeExplanation(checked(case4Facts()), code);
    for (const amount of ["₹84,000", "₹9,000", "₹75,000", "₹2,00,000", "₹2,84,000"]) expect(text).toContain(amount);
    expect(text).not.toMatch(/Dear Sir|undefined|null/);
  });
});
