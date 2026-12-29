"use client";

import { MODELS } from "@/config/models";
import { VERDICT_TONES } from "@/config/theme";
import { CLAIM_TEXT } from "@/lib/claim-text";
import type { ClaimPage } from "@/lib/client/pages";
import { explain } from "@/lib/explain";
import { COST_FACTS, WAITING_FACTS, type Analysis, type FactName } from "@/lib/facts";
import { HOME_TEXT, type Language } from "@/lib/i18n";
import { planReply } from "@/lib/rules/reply";
import { LIVE_EXTRAS_TEXT } from "@/lib/test-papers-text";
import { CostTable } from "./CostTable";
import { FlowSteps } from "./FlowSteps";
import { hasMonths, MonthBars } from "./MonthBars";
import { NeededPapers } from "./NeededPapers";
import { Proof } from "./Proof";
import { ProofMeter } from "./ProofMeter";
import { ReadAloud } from "./ReadAloud";
import { ScreenTop } from "./ScreenTop";

type Props = {
  language: Language;
  analysis: Analysis;
  /** Null for a saved sample, which no AI has just checked. */
  seconds: number | null;
  pages: ClaimPage[];
  onAddMore: () => void;
  onReply: () => void;
  onAsk: () => void;
  onDelete: () => void;
};

type ProofCard = { title: "insurerSays" | "policySays" | "policySaysToo"; quote: FactName; clause: FactName };

/** Shown in full. The insurer's reason sits beside the policy clause it relies on. */
const MAIN_PROOF: ProofCard[] = [
  { title: "insurerSays", quote: "insurerReason", clause: "insurerClause" },
  { title: "policySays", quote: "policyClause", clause: "policyClause" },
  { title: "policySays", quote: "roomClause", clause: "roomClause" },
  { title: "policySaysToo", quote: "deductionClause", clause: "deductionClause" },
];

/** Shown folded, to keep the page short. */
const OTHER_PROOF: FactName[] = [
  "policyStart",
  "continuousCover",
  "renewalDates",
  "admissionDate",
  "accidentStatus",
  "firstDiagnosis",
  "sumInsured",
  "coPayment",
  "roomRent",
  "stayDays",
  "billTotal",
  "otherRoomRent",
];

export function Result({ language, analysis, seconds, pages, onAddMore, onReply, onAsk, onDelete }: Props) {
  const text = CLAIM_TEXT[language];
  const { decision, facts } = analysis;
  const tone = decision.basis === "ROOM_WITHIN_LIMIT" ? "good" : VERDICT_TONES[decision.verdict];
  const replyKind = planReply(decision).kind;
  const isProven = (name: FactName) => facts[name].state === "PROVEN";
  const checked: readonly FactName[] = decision.check === "ROOM_RENT" ? COST_FACTS : WAITING_FACTS;
  const relevant = (name: FactName) => isProven(name) && checked.includes(name);
  const mainProof = MAIN_PROOF.filter(({ quote }) => relevant(quote));
  const otherProof = OTHER_PROOF.filter(relevant);

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} />
      <FlowSteps current="result" text={text.flowSteps} />

      <section className="verdict" style={{ color: `var(--color-${tone})`, background: `var(--color-${tone}-soft)` }}>
        <div className="verdict-top">
          <h1 tabIndex={-1}>{text.verdicts[decision.basis]}</h1>
          <ReadAloud
            language={language}
            spokenText={[text.verdicts[decision.basis], ...explain(analysis, language)].join(". ")}
          />
        </div>
        {hasMonths(decision) && <MonthBars needed={decision.requiredMonths!} completed={decision.completedMonths!} text={HOME_TEXT[language]} />}
        {explain(analysis, language).map((sentence) => <p key={sentence}>{sentence}</p>)}
      </section>

      <ProofMeter checked={analysis} text={text} language={language} isSample={seconds === null} />

      {seconds !== null && (
        <aside className="live-receipt" aria-label={LIVE_EXTRAS_TEXT[language].receiptTitle}>
          <strong>{LIVE_EXTRAS_TEXT[language].receiptTitle}</strong>
          <span translate="no">{LIVE_EXTRAS_TEXT[language].receiptMeta(MODELS.read, MODELS.proof, seconds)}</span>
        </aside>
      )}

      <div className="actions two-up">
        {replyKind !== "NONE" && (
          <button type="button" className="primary" onClick={onReply}>{text.reply.open[replyKind]}</button>
        )}
        <button type="button" onClick={onAsk}>{text.ask.open}</button>
      </div>

      {decision.failures.length > 0 && <NeededPapers failures={decision.failures} text={text} language={language} />}
      {decision.cost && <CostTable cost={decision.cost} text={text.cost} language={language} />}

      {mainProof.length > 0 && (
        <div className="proof-grid">
          {mainProof.map(({ title, quote, clause }) => (
            <Proof
              key={quote}
              title={text[title]}
              clause={isProven(clause) ? facts[clause].value : null}
              fact={facts[quote]}
              pages={pages}
              text={text}
              language={language}
            />
          ))}
        </div>
      )}

      {otherProof.length > 0 && (
        <section aria-labelledby="other-proof-heading">
          <h2 id="other-proof-heading">{text.otherProof}</h2>
          {otherProof.map((name) => (
            <details key={name}>
              <summary>
                <span>
                  {text.factNames[name]}: <q lang="en">{facts[name].quote}</q>
                </span>
              </summary>
              <Proof fact={facts[name]} pages={pages} text={text} language={language} />
            </details>
          ))}
        </section>
      )}

      <div style={{ marginTop: "1.5rem" }}>
        <button type="button" className="wide" onClick={onAddMore}>
          {seconds === null ? text.sample.ownClaim : text.addMore}
        </button>
      </div>
      <p className="hint">{seconds === null ? text.sample.label : `${text.aiNote} ${text.took(seconds)}`}</p>
    </main>
  );
}
