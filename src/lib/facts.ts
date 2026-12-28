/** Facts used to check a waiting-period rejection. */
export const WAITING_FACTS = [
  "insurerReason",
  "insurerClause",
  "policyClause",
  "clauseKind",
  "requiredMonths",
  "policyStart",
  "continuousCover",
  "renewalDates",
  "admissionDate",
  "conditionCovered",
  "accidentException",
  "accidentStatus",
  "lookBackMonths",
  "firstDiagnosis",
] as const;

/** Facts used to check room-rent costs. No rejection letter is needed. */
export const COST_FACTS = [
  "sumInsured",
  "roomClause",
  "roomLimit",
  "deductionClause",
  "reducedCharges",
  "exemptCharges",
  "coPayment",
  "roomRent",
  "stayDays",
  "billTotal",
  "otherRoomRent",
] as const;

export const FACT_NAMES = [...WAITING_FACTS, ...COST_FACTS] as const;

export type FactName = (typeof FACT_NAMES)[number];

export const FACT_STATES = [
  "PROVEN",
  "MISSING",
  "UNREADABLE",
  "CONFLICTING",
  "NOT_PROVEN",
  "BLACKED_OUT",
  "NOT_SUPPORTED",
  "UNCLEAR_SPLIT",
] as const;

export type FailReason = Exclude<(typeof FACT_STATES)[number], "PROVEN">;

/** One fact read from the papers. `state` is PROVEN only after every proof check passes. */
export type Fact = {
  state: "PROVEN" | FailReason;
  value: string | null;
  page: number | null;
  quote: string | null;
};

export const LINE_KINDS = ["room", "reduced", "not_reduced", "unclear"] as const;

/** One line of the hospital bill. `value` is the amount in rupees. */
export type BillLine = Fact & { label: string; kind: (typeof LINE_KINDS)[number] };

export type Facts = Record<FactName, Fact> & { billLines: BillLine[] };

export type Verdict = "LOOKS_WRONG" | "LOOKS_VALID" | "NEED_MORE_PAPERS" | "COST_WARNING";

export type Paper =
  | "REJECTION_LETTER"
  | "POLICY"
  | "RENEWAL_PROOF"
  | "HOSPITAL_NOTE"
  | "HOSPITAL_ESTIMATE"
  | "INSURER_RECORD"
  | "FIRST_DIAGNOSIS_RECORD"
  | "PROPOSAL_FORM";

export type Failure = {
  fact: FactName | "billLines";
  reason: FailReason;
  papers: Paper[];
  page: number | null;
};

/** Money in paise. */
export type Cost = {
  limitPerDay: number;
  rentPerDay: number;
  /** Filled only when the family has something to pay. */
  share: {
    days: number;
    roomDifference: number;
    reducedCharges: number;
    reducedDifference: number;
    overSumInsured: number;
    total: number;
    insurer: number;
    family: number;
  } | null;
  /** Another room on offer that is within the limit. */
  otherRoomPerDay: number | null;
};

export type Decision = {
  /** Which question was answered. It also tells the screen which facts matter. */
  check: "WAITING_PERIOD" | "ROOM_RENT";
  verdict: Verdict;
  /** Why the verdict was reached, so the screen can use fixed, reviewed wording. */
  basis:
    | "WAIT_COMPLETED"
    | "ACCIDENT_EXCEPTION"
    | "WAIT_NOT_COMPLETED"
    | "ROOM_OVER_LIMIT"
    | "ROOM_WITHIN_LIMIT"
    | "OVER_SUM_INSURED"
    | "FACTS_MISSING";
  completedMonths: number | null;
  requiredMonths: number | null;
  waitEnds: string | null;
  cost: Cost | null;
  failures: Failure[];
};

/** What each set of rules returns, before the kind of check is added. */
export type Outcome = Omit<Decision, "check">;

export type Checked = { decision: Decision; facts: Facts };

/** `seal` lets the server recognise its own facts later without storing them. */
export type Analysis = Checked & { seal: string };

export type ErrorCode =
  | "BAD_FILE"
  | "BAD_REQUEST"
  | "TOO_LARGE"
  | "TOO_MANY_PAGES"
  | "NO_CONSENT"
  | "FORBIDDEN"
  | "RATE_LIMITED"
  | "BUSY"
  | "CANCELLED"
  | "TIMEOUT"
  | "AI_UNAVAILABLE"
  | "NOT_CONFIGURED"
  | "OFFLINE";

/** Messages sent one per line while a claim is being checked. */
export type AnalyzeEvent =
  | { type: "progress"; step: "reading" | "checking" }
  | { type: "result"; analysis: Analysis }
  | { type: "error"; code: ErrorCode };
