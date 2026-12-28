import type { SampleId } from "./demo/saved-facts";
import type { Decision, ErrorCode, FailReason, Failure, Paper } from "./facts";
import type { Language } from "./i18n";
import type { ReplyPlan } from "./rules/reply";
import { en } from "./text/en";
import { hi } from "./text/hi";
import { te } from "./text/te";

type ReplyKind = ReplyPlan["kind"];
type Basis = Decision["basis"];
type CostBasis = "ROOM_OVER_LIMIT" | "ROOM_WITHIN_LIMIT" | "OVER_SUM_INSURED";

/** Dates and month counts, already written in the reader's language. */
export type WaitDetails = { start: string; admission: string; ends: string; completedMonths: number | null; requiredMonths: number | null };

/** Money, already written in the reader's language. */
export type CostDetails = { limit: string; rent: string; family: string; total: string; otherRoom: string | null };

export type ClaimText = {
  back: string;
  deleteNow: string;
  addTitle: string;
  addHelp: string;
  camera: string;
  upload: string;
  fileHelp: string;
  preparing: string;
  page: (n: number) => string;
  hide: string;
  retake: string;
  remove: string;
  hidden: string;
  hideTitle: string;
  hideHelp: string;
  undo: string;
  save: string;
  cancel: string;
  consentTitle: string;
  consent: string;
  agree: string;
  check: string;
  steps: Record<"uploading" | "reading" | "checking", string>;
  retry: string;
  errors: Record<ErrorCode, string>;
  verdicts: Record<Basis, string>;
  explain: Record<Exclude<Basis, CostBasis>, (details: WaitDetails) => string[]> &
    Record<CostBasis, (details: CostDetails) => string[]>;
  insurerSays: string;
  policySays: string;
  policySaysToo: string;
  otherProof: string;
  clause: string;
  noHighlight: string;
  needTitle: string;
  factNames: Record<Failure["fact"], string>;
  reasons: Record<FailReason, string>;
  papers: Record<Paper, string>;
  retakePage: (n: number) => string;
  addPaper: (paper: string) => string;
  addMore: string;
  took: (seconds: number) => string;
  cost: {
    title: string;
    limit: string;
    rent: string;
    room: (days: number) => string;
    reduced: (total: string, percent: string) => string;
    overSumInsured: string;
    family: string;
    insurer: string;
    total: string;
    note: string;
  };
  aiNote: string;
  reply: {
    open: Record<ReplyKind, string>;
    title: Record<ReplyKind, string>;
    help: Record<ReplyKind, string>;
    neverSent: string;
    alsoAskHospital: (papers: string) => string;
    writing: string;
    ready: string;
    label: string;
    fillBlanks: string;
    copy: string;
    copied: Record<"yes" | "no", string>;
    download: string;
    aiNote: string;
  };
  ask: {
    open: string;
    title: string;
    help: string;
    examples: string[];
    label: string;
    send: string;
    thinking: string;
    noAnswer: string;
    aiNote: string;
  };
  /** What a policy clause means, for any claim. Used only with proven numbers. */
  clauseMeans: {
    listed: (months: string) => string;
    preExisting: (months: string) => string;
    lookBack: (months: string) => string;
    notForAccidents: string;
    roomLimit: (limit: string) => string;
    otherCharges: string;
  };
  sample: {
    title: string;
    help: string;
    /** Must always say that this is not live AI. */
    label: string;
    names: Record<SampleId, string>;
    tags: Record<SampleId, string>;
    opening: string;
    failed: string;
    askHelp: string;
    next: Record<Exclude<ReplyKind, "NONE">, string>;
    clauseMeaning: Record<SampleId, string>;
    ownClaim: string;
  };
  proofMeter: {
    title: string;
    summary: (checked: number, proven: number) => string;
    allProven: string;
    failedList: (names: string) => string;
    sampleNote: string;
  };
  flowSteps: {
    label: string;
    add: string;
    result: string;
    next: string;
  };
};

export const CLAIM_TEXT: Record<Language, ClaimText> = { en, hi, te };

export function formatDate(iso: string, language: Language): string {
  return new Intl.DateTimeFormat(`${language}-IN`, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

/** Paise as rupees with Indian commas. Paise are shown only when there are any. */
export function formatMoney(paise: number, language: Language): string {
  const digits = paise % 100 === 0 ? 0 : 2;
  const format = { style: "currency", currency: "INR", minimumFractionDigits: digits, maximumFractionDigits: digits } as const;
  return new Intl.NumberFormat(`${language}-IN`, format).format(paise / 100);
}

export function formatPercent(part: number, whole: number, language: Language): string {
  return new Intl.NumberFormat(`${language}-IN`, { style: "percent", maximumFractionDigits: 1 }).format(part / whole);
}

export function formatList(items: string[], language: Language): string {
  return new Intl.ListFormat(`${language}-IN`, { type: "conjunction" }).format(items);
}
