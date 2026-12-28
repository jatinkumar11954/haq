import { describe, expect, it } from "vitest";
import { CLAIM_TEXT } from "@/lib/claim-text";
import {
  createDemoShiftQueue,
  deskActionFor,
  filterDeskCases,
  roomSwitchSavings,
  splitPaperDuties,
  summarizeDesk,
} from "@/lib/hospital-desk";
import { HOSPITAL_TEXT } from "@/lib/hospital-text";
import { LANGUAGES } from "@/lib/i18n";

describe("hospital TPA desk queue", () => {
  it("loads all 4 hospital use cases deterministically without a server seal", () => {
    const queue = createDemoShiftQueue();
    expect(queue).toHaveLength(4);
    expect(queue.map((item) => item.analysis.decision.verdict)).toEqual([
      "LOOKS_WRONG",
      "LOOKS_VALID",
      "NEED_MORE_PAPERS",
      "COST_WARNING",
    ]);
    expect(queue.every((item) => item.analysis.seal === "")).toBe(true);
    expect(queue.map((item) => deskActionFor(item.analysis))).toEqual([
      "REVIEW_REQUEST",
      "EXPLANATION",
      "PAPER_REQUEST",
      "EXPLANATION",
    ]);
  });

  it("summarizes shift KPIs and calculates pre-admission room-switch savings", () => {
    const queue = createDemoShiftQueue();
    const kpis = summarizeDesk(queue);
    expect(kpis).toEqual({
      total: 4,
      wrongfulDenials: 1,
      costWarnings: 1,
      missingPapers: 1,
      validDenials: 1,
      flaggedExposurePaise: 8_400_000,
      avoidableSavingsPaise: 8_400_000,
    });
    expect(roomSwitchSavings(queue[3].analysis)).toBe(8_400_000);
    expect(roomSwitchSavings(queue[0].analysis)).toBe(0);
  });

  it("splits missing documents cleanly between hospital MRD and insurer/family", () => {
    const queue = createDemoShiftQueue();
    const missingCase = queue.find((item) => item.sampleId === "papers")!;
    const duties = splitPaperDuties(missingCase.analysis);
    expect(duties.hospital).toEqual(["FIRST_DIAGNOSIS_RECORD"]);
    expect(duties.insurer).toEqual(["INSURER_RECORD", "PROPOSAL_FORM"]);
  });

  it("filters shift cases by verdict and free-text query", () => {
    const queue = createDemoShiftQueue();
    const titleOf = (item: (typeof queue)[number]) => CLAIM_TEXT.en.sample.names[item.sampleId!];
    expect(filterDeskCases(queue, "COST_WARNING", "", titleOf)).toHaveLength(1);
    expect(filterDeskCases(queue, "ALL", "4.2(a)", titleOf).map((item) => item.token)).toEqual(["TPA-103"]);
    expect(filterDeskCases(queue, "ALL", "TPA-101", titleOf).map((item) => item.sampleId)).toEqual(["wrong"]);
  });
});

describe("hospital desk text", () => {
  it.each(LANGUAGES)("clearly states demo cases are not live AI in $name", ({ code }) => {
    const text = HOSPITAL_TEXT[code];
    expect(text.title.trim().length).toBeGreaterThan(0);
    expect(text.demoBanner.trim().length).toBeGreaterThan(0);
  });

  it("keeps explicit not-live-AI labels across all three languages", () => {
    expect(HOSPITAL_TEXT.en.demoBanner).toMatch(/not live AI/i);
    expect(HOSPITAL_TEXT.hi.demoBanner).toContain("लाइव AI नहीं");
    expect(HOSPITAL_TEXT.te.demoBanner).toContain("లైవ్ AI కాదు");
  });
});
