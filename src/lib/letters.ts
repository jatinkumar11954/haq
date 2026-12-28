import { formatDate } from "./claim-text";
import type { Checked, Paper } from "./facts";
import type { LetterPlan, PaperRequest } from "./rules/reply";

type PaperPlan = Extract<LetterPlan, { kind: "PAPER_REQUEST" }>;

const PAPER_WORDS: Record<Paper, string> = {
  REJECTION_LETTER: "the full rejection letter, with the reason and the clause number",
  POLICY: "my full policy schedule and policy wording",
  RENEWAL_PROOF: "proof of each renewal of my policy",
  INSURER_RECORD: "any earlier consultation record you relied on",
  PROPOSAL_FORM: "my proposal form with the health declarations",
  HOSPITAL_NOTE: "the hospital admission note",
  HOSPITAL_ESTIMATE: "the full estimate or bill, with each charge on its own line",
  FIRST_DIAGNOSIS_RECORD: "the first diagnosis or prescription record",
};

/** Used when the family may already have a hospital note, but not one that states this. */
const NOTE_THAT_SAYS: Partial<Record<PaperRequest["fact"], string>> = {
  accidentStatus: "a hospital note that says whether an accident caused the condition",
  conditionCovered: "a hospital note that names the diagnosis",
  admissionDate: "a hospital note that shows the admission date",
};

const requestWords = ({ fact, paper }: PaperRequest) => (paper === "HOSPITAL_NOTE" && NOTE_THAT_SAYS[fact]) || PAPER_WORDS[paper];

function clauseNumber({ facts }: Checked): string {
  return (facts.insurerClause.value ?? "").replace(/^\s*clause\s*/i, "");
}

function reviewReason(checked: Checked): string {
  const { facts, decision } = checked;
  if (decision.basis === "ACCIDENT_EXCEPTION") {
    return `My claim was refused under Clause ${clauseNumber(checked)} because of a waiting period.

The papers say:
- Policy: "${facts.accidentException.quote}"
- Hospital: "${facts.accidentStatus.quote}"`;
  }
  return `My claim was refused under Clause ${clauseNumber(checked)} because the ${decision.requiredMonths}-month waiting period was said to be incomplete.

The papers show:
- First policy start date: ${formatDate(facts.policyStart.value!, "en")}
- Hospital admission date: ${formatDate(facts.admissionDate.value!, "en")}
- Full months of cover completed: ${decision.completedMonths}
- Full months required by the clause: ${decision.requiredMonths}

On these dates, the waiting period was complete on the admission date.`;
}

type Parts = { to: string; subject: string; blanks: string[]; body: string };

/** Words in [ ] are filled in by the family. Haq never asks for them. */
const layOut = ({ to, subject, blanks, body }: Parts) => `To: ${to}
Subject: ${subject}
${blanks.join("\n")}

Dear Sir or Madam,

${body}

Yours faithfully,
[your name]`;

const POLICY_BLANK = "Policy number: [policy number]";
const CLAIM_BLANK = "Claim reference: [claim reference]";

export function reviewLetter(checked: Checked): string {
  const ending =
    "Please review the decision and send me your answer in writing. If you do not change it, please tell me the exact clause and the proof you relied on.";
  return layOut({
    to: "The Grievance Team",
    subject: "Request to review a claim decision",
    blanks: [POLICY_BLANK, CLAIM_BLANK],
    body: `${reviewReason(checked)}\n\n${ending}`,
  });
}

export function paperRequestLetter({ to, requests }: PaperPlan, { decision }: Checked): string {
  const list = [...new Set(requests.map(requestWords))].map((words) => `- ${words}`).join("\n");
  const body = `I need these papers to understand my claim. Please send me a copy of:\n${list}`;
  if (to === "HOSPITAL") {
    const blanks = ["Patient name: [patient name]", "Hospital number: [hospital number]"];
    return layOut({ to: "The Hospital Records Department", subject: "Request for papers", blanks, body });
  }
  // A cost check happens before there is any claim to refer to.
  const blanks = decision.check === "ROOM_RENT" ? [POLICY_BLANK] : [POLICY_BLANK, CLAIM_BLANK];
  return layOut({ to: "The Claims Department", subject: "Request for papers", blanks, body });
}
