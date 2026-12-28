import type { Decision, Failure, FailReason, Paper } from "@/lib/facts";

export type Holder = "INSURER" | "HOSPITAL";

export const HELD_BY: Record<Paper, Holder> = {
  REJECTION_LETTER: "INSURER",
  POLICY: "INSURER",
  RENEWAL_PROOF: "INSURER",
  INSURER_RECORD: "INSURER",
  PROPOSAL_FORM: "INSURER",
  HOSPITAL_NOTE: "HOSPITAL",
  HOSPITAL_ESTIMATE: "HOSPITAL",
  FIRST_DIAGNOSIS_RECORD: "HOSPITAL",
};

/** The fact matters too: a family may have the paper, but not one that states this fact. */
export type PaperRequest = { fact: Failure["fact"]; paper: Paper };

export type LetterPlan =
  | { kind: "REVIEW_REQUEST" }
  /** `alsoAskHospital` lists papers this letter leaves out, because someone else holds them. */
  | { kind: "PAPER_REQUEST"; to: Holder; requests: PaperRequest[]; alsoAskHospital: Paper[] };

/** EXPLANATION is for the family only. NONE means no letter would help. */
export type ReplyPlan = LetterPlan | { kind: "EXPLANATION" } | { kind: "NONE" };

/** For the other reasons, sending more papers would not help. */
export const canPapersHelp = (reason: FailReason): boolean => reason !== "NOT_SUPPORTED" && reason !== "UNCLEAR_SPLIT";

/** Only a wrong rejection may be challenged. Missing papers may only be asked for. */
export function planReply({ verdict, failures }: Decision): ReplyPlan {
  if (verdict === "LOOKS_WRONG") return { kind: "REVIEW_REQUEST" };
  if (verdict !== "NEED_MORE_PAPERS") return { kind: "EXPLANATION" };

  const requests = failures
    .filter(({ reason }) => reason === "MISSING")
    .flatMap(({ fact, papers }) => papers.map((paper) => ({ fact, paper })));
  if (requests.length === 0) return { kind: "NONE" };

  const heldBy = (holder: Holder) => requests.filter(({ paper }) => HELD_BY[paper] === holder);
  const fromInsurer = heldBy("INSURER");
  const fromHospital = heldBy("HOSPITAL");
  if (fromInsurer.length === 0) return { kind: "PAPER_REQUEST", to: "HOSPITAL", requests: fromHospital, alsoAskHospital: [] };
  const alsoAskHospital = [...new Set(fromHospital.map(({ paper }) => paper))];
  return { kind: "PAPER_REQUEST", to: "INSURER", requests: fromInsurer, alsoAskHospital };
}
