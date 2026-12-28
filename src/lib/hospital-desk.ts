import type { ClaimPage } from "@/lib/client/pages";
import { SAMPLE_IDS, SAVED_FACTS, type SampleId } from "@/lib/demo/saved-facts";
import type { Analysis, Paper, Verdict } from "@/lib/facts";
import { summarizeProof } from "@/lib/proof-meter";
import { HELD_BY, planReply, type ReplyPlan } from "@/lib/rules/reply";
import { decide } from "@/lib/rules/verdict";
import type { Exchange, Reply } from "@/components/useClaim";

export type DeskFilter = "ALL" | Verdict;

export type DeskStage = "NEW" | "IN_REVIEW" | "HANDED_TO_FAMILY";

export type HospitalCase = {
  id: string;
  /** Short desk token shown in the queue (never real patient PII). */
  token: string;
  departmentKey: "surgery" | "ophthalmology" | "medicine" | "preAdmission" | "liveDesk";
  /** Present when this case is one of the 4 built-in made-up samples. */
  sampleId: SampleId | null;
  /** Null for saved samples, which no live AI checked. */
  seconds: number | null;
  analysis: Analysis;
  pages: ClaimPage[];
  pagesLoaded: boolean;
  reply: Reply | null;
  exchanges: Exchange[];
  stage: DeskStage;
};

export type DeskKpis = {
  total: number;
  wrongfulDenials: number;
  costWarnings: number;
  missingPapers: number;
  validDenials: number;
  /** Sum of estimated family out-of-pocket exposure across cost-warning cases, in paise. */
  flaggedExposurePaise: number;
  /** Sum of avoidable room-rent deductions where an in-limit room is available, in paise. */
  avoidableSavingsPaise: number;
};

export type PaperDuties = {
  hospital: Paper[];
  insurer: Paper[];
};

const SAMPLE_META: Record<SampleId, { token: string; departmentKey: HospitalCase["departmentKey"] }> = {
  wrong: { token: "TPA-101", departmentKey: "surgery" },
  valid: { token: "TPA-102", departmentKey: "ophthalmology" },
  papers: { token: "TPA-103", departmentKey: "medicine" },
  cost: { token: "TPA-104", departmentKey: "preAdmission" },
};

/**
 * Builds the 4 demo shift cases deterministically from saved sample facts.
 * Verdicts and sums are always computed by TypeScript rules, never hardcoded.
 */
export function createDemoShiftQueue(): HospitalCase[] {
  return SAMPLE_IDS.map((sampleId) => {
    const facts = SAVED_FACTS[sampleId];
    const meta = SAMPLE_META[sampleId];
    return {
      id: `sample-${sampleId}`,
      token: meta.token,
      departmentKey: meta.departmentKey,
      sampleId,
      seconds: null,
      analysis: { facts, decision: decide(facts), seal: "" },
      pages: [],
      pagesLoaded: false,
      reply: null,
      exchanges: [],
      stage: "NEW",
    };
  });
}

/** Calculates shift-level counts and room-rent exposure across the in-memory queue. */
export function summarizeDesk(cases: readonly HospitalCase[]): DeskKpis {
  let wrongfulDenials = 0;
  let costWarnings = 0;
  let missingPapers = 0;
  let validDenials = 0;
  let flaggedExposurePaise = 0;
  let avoidableSavingsPaise = 0;

  for (const item of cases) {
    const { decision } = item.analysis;
    if (decision.verdict === "LOOKS_WRONG") wrongfulDenials += 1;
    else if (decision.verdict === "LOOKS_VALID") validDenials += 1;
    else if (decision.verdict === "NEED_MORE_PAPERS") missingPapers += 1;
    else if (decision.verdict === "COST_WARNING") {
      costWarnings += 1;
      if (decision.cost?.share) {
        flaggedExposurePaise += decision.cost.share.family;
        avoidableSavingsPaise += roomSwitchSavings(item.analysis);
      }
    }
  }

  return {
    total: cases.length,
    wrongfulDenials,
    costWarnings,
    missingPapers,
    validDenials,
    flaggedExposurePaise,
    avoidableSavingsPaise,
  };
}

/**
 * Computes how much a family avoids in room-rent & proportionate deductions by choosing
 * an available room within the policy limit (assuming other hospital charges stay unchanged).
 */
export function roomSwitchSavings(analysis: Analysis): number {
  const cost = analysis.decision.cost;
  if (!cost?.share || cost.otherRoomPerDay === null) return 0;
  return cost.share.roomDifference + cost.share.reducedDifference;
}

/** Splits missing/unproven documents into Hospital desk responsibilities vs Insurer/family records. */
export function splitPaperDuties(analysis: Analysis): PaperDuties {
  const hospital = new Set<Paper>();
  const insurer = new Set<Paper>();
  for (const failure of analysis.decision.failures) {
    for (const paper of failure.papers) {
      if (HELD_BY[paper] === "HOSPITAL") hospital.add(paper);
      else insurer.add(paper);
    }
  }
  return { hospital: [...hospital], insurer: [...insurer] };
}

/** Returns the primary desk action code for a case, derived purely from deterministic rules. */
export function deskActionFor(analysis: Analysis): ReplyPlan["kind"] {
  return planReply(analysis.decision).kind;
}

/** Filters the shift queue by verdict and optional free-text query (token, clause, quote). */
export function filterDeskCases(
  cases: readonly HospitalCase[],
  filter: DeskFilter,
  query: string,
  titleOf: (item: HospitalCase) => string,
): HospitalCase[] {
  const cleaned = query.trim().toLowerCase();
  return cases.filter((item) => {
    if (filter !== "ALL" && item.analysis.decision.verdict !== filter) return false;
    if (!cleaned) return true;
    const { facts } = item.analysis;
    const haystack = [
      item.token,
      titleOf(item),
      facts.insurerClause.value ?? "",
      facts.policyClause.value ?? "",
      facts.roomClause.value ?? "",
      facts.insurerReason.quote ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(cleaned);
  });
}

export function caseProofCounts(item: HospitalCase) {
  return summarizeProof(item.analysis);
}
