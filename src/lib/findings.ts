import { CLAIM_TEXT, formatDate, formatList } from "./claim-text";
import { costRows } from "./cost-rows";
import { explain } from "./explain";
import { COST_FACTS, WAITING_FACTS, type Checked, type Failure } from "./facts";
import { canPapersHelp, HELD_BY, planReply, type ReplyPlan } from "./rules/reply";

const NEXT_STEP: Record<ReplyPlan["kind"], string> = {
  REVIEW_REQUEST: "The family can ask the insurer to review its decision. Haq can prepare the letter. The family sends it.",
  PAPER_REQUEST: "The family can ask for the missing papers. Haq can prepare the letter. The family sends it.",
  EXPLANATION: "Haq does not suggest a challenge. The family can read or save the explanation.",
  NONE: "The family should follow whatToDo under stillNeeded.",
};

function whatToDo({ reason, papers, page }: Failure): string {
  const text = CLAIM_TEXT.en;
  if (reason === "UNCLEAR_SPLIT") return "Ask the hospital to list these charges on separate lines.";
  if (!canPapersHelp(reason)) return "More papers will not help. Ask the insurer or the hospital about this.";
  if (reason === "BLACKED_OUT" && page) return text.retakePage(page);
  return text.addPaper(formatList(papers.map((paper) => text.papers[paper]), "en"));
}

/** Everything Haq has established, in plain English. AI may write only from this. */
export function describeFindings(checked: Checked) {
  const { facts, decision } = checked;
  const { completedMonths, requiredMonths, waitEnds, cost } = decision;
  const text = CLAIM_TEXT.en;
  const names = decision.check === "ROOM_RENT" ? COST_FACTS : WAITING_FACTS;
  const isUnfinished = completedMonths !== null && requiredMonths !== null && completedMonths < requiredMonths;

  return {
    result: text.verdicts[decision.basis],
    explanation: explain(checked, "en"),
    waitingPeriod: requiredMonths === null ? null : {
      completedMonths,
      requiredMonths,
      monthsLeftOnAdmission: isUnfinished ? requiredMonths - completedMonths : 0,
      endsOn: waitEnds && formatDate(waitEnds, "en"),
    },
    money: cost && costRows(cost, text.cost, "en").map(({ label, amount }) => `${label}: ${amount}`),
    stillNeeded: decision.failures.map((failure) => ({
      what: text.factNames[failure.fact],
      why: text.reasons[failure.reason],
      whatToDo: whatToDo(failure),
      whoToAsk: canPapersHelp(failure.reason) ? failure.papers.map((paper) => `${text.papers[paper]}: ask the ${HELD_BY[paper].toLowerCase()}`) : [],
    })),
    nextStep: NEXT_STEP[planReply(decision).kind],
    proof: names.filter((name) => facts[name].state === "PROVEN").map((name) => ({
      what: text.factNames[name],
      value: facts[name].value,
      page: facts[name].page,
      quote: facts[name].quote,
    })),
  };
}

export type Findings = ReturnType<typeof describeFindings>;
