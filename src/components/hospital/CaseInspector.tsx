"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_LETTER_LENGTH, MAX_QUESTION_LENGTH } from "@/config/limits";
import { VERDICT_TONES } from "@/config/theme";
import { CLAIM_TEXT, formatList, formatMoney } from "@/lib/claim-text";
import { explain } from "@/lib/explain";
import { COST_FACTS, WAITING_FACTS, type ErrorCode, type FactName } from "@/lib/facts";
import {
  deskActionFor,
  roomSwitchSavings,
  splitPaperDuties,
  type DeskStage,
  type HospitalCase,
} from "@/lib/hospital-desk";
import { HOSPITAL_TEXT } from "@/lib/hospital-text";
import { HOME_TEXT, type Language } from "@/lib/i18n";
import { planReply } from "@/lib/rules/reply";
import { CostTable } from "@/components/CostTable";
import { NeededPapers } from "@/components/NeededPapers";
import { hasMonths, MonthBars } from "@/components/MonthBars";
import { Proof } from "@/components/Proof";
import { ProofMeter } from "@/components/ProofMeter";
import styles from "./HospitalDesk.module.css";

type TabId = "overview" | "proof" | "letter" | "ask";
const TABS: TabId[] = ["overview", "proof", "letter", "ask"];
const STAGES: DeskStage[] = ["NEW", "IN_REVIEW", "HANDED_TO_FAMILY"];

type ProofCard = { title: "insurerSays" | "policySays" | "policySaysToo"; quote: FactName; clause: FactName };

const MAIN_PROOF: ProofCard[] = [
  { title: "insurerSays", quote: "insurerReason", clause: "insurerClause" },
  { title: "policySays", quote: "policyClause", clause: "policyClause" },
  { title: "policySays", quote: "roomClause", clause: "roomClause" },
  { title: "policySaysToo", quote: "deductionClause", clause: "deductionClause" },
];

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

function downloadText(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type Props = {
  item: HospitalCase;
  title: string;
  language: Language;
  isLoadingPages: boolean;
  pagesError: boolean;
  isWriting: boolean;
  actionError: ErrorCode | null;
  onLoadPages: (id: string) => void;
  onStageChange: (id: string, stage: DeskStage) => void;
  onPrepareReply: (id: string) => void;
  onEditReply: (id: string, text: string) => void;
  onAsk: (id: string, question: string) => Promise<boolean>;
};

export function CaseInspector({
  item,
  title,
  language,
  isLoadingPages,
  pagesError,
  isWriting,
  actionError,
  onLoadPages,
  onStageChange,
  onPrepareReply,
  onEditReply,
  onAsk,
}: Props) {
  const [tab, setTab] = useState<TabId>("overview");
  const [question, setQuestion] = useState("");
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const replyBox = useRef<HTMLTextAreaElement>(null);

  const claimText = CLAIM_TEXT[language];
  const deskText = HOSPITAL_TEXT[language];
  const { analysis } = item;
  const { decision, facts } = analysis;
  const isSample = item.sampleId !== null;
  const tone = decision.basis === "ROOM_WITHIN_LIMIT" ? "good" : VERDICT_TONES[decision.verdict];
  const plan = planReply(decision);
  const actionKind = deskActionFor(analysis);
  const duties = splitPaperDuties(analysis);
  const savingsPaise = roomSwitchSavings(analysis);

  const isProven = (name: FactName) => facts[name].state === "PROVEN";
  const checkedSet: readonly FactName[] = decision.check === "ROOM_RENT" ? COST_FACTS : WAITING_FACTS;
  const relevant = (name: FactName) => isProven(name) && checkedSet.includes(name);
  const mainProof = MAIN_PROOF.filter(({ quote }) => relevant(quote));
  const otherProof = OTHER_PROOF.filter(relevant);

  const alsoAsk = plan.kind === "PAPER_REQUEST" ? plan.alsoAskHospital : [];
  const isLetter = plan.kind !== "EXPLANATION";
  const suggestedQuestions = claimText.ask.examples.filter(
    (example) => isSample || !item.exchanges.some((exchange) => exchange.question === example),
  );

  // Auto-load sample PDF pages when switching to the Proof tab.
  useEffect(() => {
    if (tab === "proof" && isSample && !item.pagesLoaded && !isLoadingPages) {
      onLoadPages(item.id);
    }
  }, [tab, isSample, item.id, item.pagesLoaded, isLoadingPages, onLoadPages]);

  // Auto-prepare sample/explanation reply when opening Letter tab.
  useEffect(() => {
    if (tab === "letter" && !item.reply && !isWriting && plan.kind !== "NONE" && (isSample || plan.kind === "EXPLANATION")) {
      onPrepareReply(item.id);
    }
  }, [tab, item.id, item.reply, isWriting, plan.kind, isSample, onPrepareReply]);

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = TABS.indexOf(tab);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % TABS.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TABS.length - 1;
    else return;
    event.preventDefault();
    const nextTab = TABS[nextIndex];
    setTab(nextTab);
    tabRefs.current[nextIndex]?.focus();
  }

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(item.reply?.text ?? "");
      setCopied("yes");
    } catch {
      replyBox.current?.select();
      setCopied("no");
    }
  }

  async function submitQuestion(asked: string) {
    setQuestion(asked);
    if (await onAsk(item.id, asked)) setQuestion("");
  }

  function handleQuestionForm(event: FormEvent) {
    event.preventDefault();
    if (question.trim() && !isWriting) void submitQuestion(question.trim());
  }

  return (
    <article className={styles.inspector} aria-label={title}>
      <header className={styles.inspectorHeader}>
        <div>
          <div className={styles.inspectorMeta}>
            <span className="pill tabular">{item.token}</span>
            <span className={styles.deptLabel}>{deskText.departments[item.departmentKey]}</span>
            <span className={`pill ${isSample ? "pill-warn" : "pill-good"}`}>
              {isSample ? deskText.sampleTag : deskText.liveTag}
            </span>
          </div>
          <h2 className={styles.inspectorTitle}>{title}</h2>
        </div>

        <div className={styles.stageControl}>
          <label htmlFor={`stage-${item.id}`} className={styles.stageLabel}>{deskText.stageLabel}</label>
          <select
            id={`stage-${item.id}`}
            className={styles.stageSelect}
            value={item.stage}
            onChange={(event) => onStageChange(item.id, event.target.value as DeskStage)}
          >
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>{deskText.stages[stage]}</option>
            ))}
          </select>
        </div>
      </header>

      <div
        role="tablist"
        aria-label={deskText.tabsLabel}
        className={styles.tablist}
        onKeyDown={onTabKeyDown}
      >
        {TABS.map((tabId, index) => {
          const selected = tab === tabId;
          return (
            <button
              key={tabId}
              ref={(node) => { tabRefs.current[index] = node; }}
              id={`tab-${tabId}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              className={styles.tab}
              onClick={() => {
                setTab(tabId);
                setCopied(null);
              }}
            >
              {deskText.tabs[tabId]}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" aria-labelledby="tab-overview" hidden={tab !== "overview"}>
        <div className={styles.panelBody}>
          <section
            className="verdict"
            style={{ color: `var(--color-${tone})`, background: `var(--color-${tone}-soft)` }}
          >
            <h3 className={`verdict-stamp ${styles.stampHeading}`}>{claimText.verdicts[decision.basis]}</h3>
            {hasMonths(decision) && <MonthBars needed={decision.requiredMonths!} completed={decision.completedMonths!} text={HOME_TEXT[language]} />}
            {explain(analysis, language).map((sentence) => <p key={sentence}>{sentence}</p>)}
          </section>

          <ProofMeter checked={analysis} text={claimText} language={language} isSample={isSample} />

          <section className={styles.guidanceCard}>
            <h3>{deskText.deskGuidanceTitle}</h3>
            <p>{deskText.deskGuidance[actionKind]}</p>
            <div className="page-actions">
              {plan.kind !== "NONE" && (
                <button
                  type="button"
                  className="primary small"
                  onClick={() => {
                    setTab("letter");
                    if (!item.reply) onPrepareReply(item.id);
                  }}
                >
                  {claimText.reply.open[plan.kind]}
                </button>
              )}
              <button type="button" className="small" onClick={() => setTab("proof")}>
                {deskText.tabs.proof}
              </button>
              <button type="button" className="small" onClick={() => setTab("ask")}>
                {claimText.ask.open}
              </button>
            </div>
          </section>

          {savingsPaise > 0 && decision.cost?.otherRoomPerDay !== null && decision.cost?.otherRoomPerDay !== undefined && (
            <section className={styles.savingsCard}>
              <h3>{deskText.roomSwitchTitle}</h3>
              <p>
                {deskText.roomSwitchBody(
                  formatMoney(decision.cost.otherRoomPerDay, language),
                  formatMoney(savingsPaise, language),
                )}
              </p>
            </section>
          )}

          {decision.failures.length > 0 && (
            <>
              <section className="card">
                <h3>{deskText.dutiesTitle}</h3>
                <div className={styles.dutiesGrid}>
                  <div className={styles.dutyColumn}>
                    <p className={styles.dutyHeading}>{deskText.hospitalDuties}</p>
                    {duties.hospital.length > 0 ? (
                      <ul>
                        {duties.hospital.map((paper) => <li key={paper}>{claimText.papers[paper]}</li>)}
                      </ul>
                    ) : (
                      <p className="hint">—</p>
                    )}
                  </div>
                  <div className={styles.dutyColumn}>
                    <p className={styles.dutyHeading}>{deskText.insurerDuties}</p>
                    {duties.insurer.length > 0 ? (
                      <ul>
                        {duties.insurer.map((paper) => <li key={paper}>{claimText.papers[paper]}</li>)}
                      </ul>
                    ) : (
                      <p className="hint">—</p>
                    )}
                  </div>
                </div>
              </section>
              <NeededPapers failures={decision.failures} text={claimText} language={language} />
            </>
          )}

          {decision.cost && <CostTable cost={decision.cost} text={claimText.cost} language={language} />}

          <p className="hint">
            {item.seconds === null ? claimText.sample.label : `${claimText.aiNote} ${claimText.took(item.seconds)}`}
          </p>
        </div>
      </div>

      <div role="tabpanel" aria-labelledby="tab-proof" hidden={tab !== "proof"}>
        <div className={styles.panelBody}>
          <div className="card-header">
            <h3>{deskText.proofSectionTitle}</h3>
            {isSample && !item.pagesLoaded && (
              <button
                type="button"
                className="small"
                disabled={isLoadingPages}
                onClick={() => onLoadPages(item.id)}
              >
                {isLoadingPages ? deskText.loadingPages : deskText.loadPages}
              </button>
            )}
          </div>
          {isLoadingPages && <p role="status" className="notice">{deskText.loadingPages}</p>}
          {pagesError && <p role="alert" className="problem">{deskText.pagesLoadFailed}</p>}

          {mainProof.length > 0 && (
            <div className="proof-grid">
              {mainProof.map(({ title: cardTitle, quote, clause }) => (
                <Proof
                  key={quote}
                  title={claimText[cardTitle]}
                  clause={isProven(clause) ? facts[clause].value : null}
                  fact={facts[quote]}
                  pages={item.pages}
                  text={claimText}
                  language={language}
                />
              ))}
            </div>
          )}

          {otherProof.length > 0 && (
            <section aria-labelledby={`other-proof-${item.id}`}>
              <h3 id={`other-proof-${item.id}`}>{claimText.otherProof}</h3>
              {otherProof.map((name) => (
                <details key={name}>
                  <summary>
                    <span>
                      {claimText.factNames[name]}: <q lang="en">{facts[name].quote}</q>
                    </span>
                  </summary>
                  <Proof fact={facts[name]} pages={item.pages} text={claimText} language={language} />
                </details>
              ))}
            </section>
          )}
        </div>
      </div>

      <div role="tabpanel" aria-labelledby="tab-letter" hidden={tab !== "letter"}>
        <div className={styles.panelBody}>
          {plan.kind === "NONE" ? (
            <p className="card">{deskText.noLetterNeeded}</p>
          ) : (
            <>
              <h3>{claimText.reply.title[plan.kind]}</h3>
              <p className="intro">{claimText.reply.help[plan.kind]}</p>
              {isLetter && <p className={styles.safetyStrip}>{claimText.reply.neverSent}</p>}
              {alsoAsk.length > 0 && (
                <p className={styles.warnStrip}>
                  {claimText.reply.alsoAskHospital(formatList(alsoAsk.map((paper) => claimText.papers[paper]), language))}
                </p>
              )}

              {!item.reply && !isWriting && (
                <button type="button" className="primary" onClick={() => onPrepareReply(item.id)}>
                  {deskText.openLetterCta}
                </button>
              )}

              {isWriting && (
                <>
                  <p role="status" className="notice">{claimText.reply.writing}</p>
                  <progress aria-label={claimText.reply.writing} />
                </>
              )}

              {actionError && (
                <>
                  <p role="alert" className="problem">{claimText.errors[actionError]}</p>
                  <button type="button" className="primary" onClick={() => onPrepareReply(item.id)}>
                    {claimText.retry}
                  </button>
                </>
              )}

              {item.reply && (
                <section className="card">
                  <label className={styles.fieldLabel} htmlFor={`reply-${item.id}`}>
                    {claimText.reply.label}
                  </label>
                  <textarea
                    id={`reply-${item.id}`}
                    ref={replyBox}
                    className={styles.letterBox}
                    lang={isLetter ? "en" : language}
                    value={item.reply.text}
                    maxLength={MAX_LETTER_LENGTH * 2}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(event) => {
                      onEditReply(item.id, event.target.value);
                      setCopied(null);
                    }}
                  />
                  {isLetter && /\[[^\]]+\]/.test(item.reply.text) && (
                    <p className={styles.warnStrip}>{claimText.reply.fillBlanks}</p>
                  )}
                  <div className="page-actions">
                    <button type="button" className="primary small" onClick={copyReply}>
                      {claimText.reply.copy}
                    </button>
                    <button
                      type="button"
                      className="small"
                      onClick={() => downloadText(`haq-${item.token.toLowerCase()}.txt`, item.reply!.text)}
                    >
                      {claimText.reply.download}
                    </button>
                  </div>
                  <p role="status" className="notice">{copied && claimText.reply.copied[copied]}</p>
                  {item.reply.writtenBy === "AI" && <p className="hint">{claimText.reply.aiNote}</p>}
                </section>
              )}
            </>
          )}
        </div>
      </div>

      <div role="tabpanel" aria-labelledby="tab-ask" hidden={tab !== "ask"}>
        <div className={styles.panelBody}>
          <h3>{claimText.ask.title}</h3>
          <p className="intro">{isSample ? claimText.sample.askHelp : claimText.ask.help}</p>

          <ol className={styles.talkList} aria-live="polite">
            {item.exchanges.map((exchange, index) => (
              <li key={index} className={styles.exchangeItem}>
                <p className={styles.qBubble}>{exchange.question}</p>
                <p className={styles.aBubble}>{exchange.answer ?? claimText.ask.noAnswer}</p>
              </li>
            ))}
          </ol>

          {suggestedQuestions.length > 0 && (
            <div className={styles.exampleBtns}>
              {suggestedQuestions.map((example) => (
                <button
                  key={example}
                  type="button"
                  className="small"
                  disabled={isWriting}
                  onClick={() => submitQuestion(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          )}

          {!isSample && (
            <form onSubmit={handleQuestionForm} className="card">
              <label className={styles.fieldLabel} htmlFor={`ask-${item.id}`}>
                {claimText.ask.label}
              </label>
              <textarea
                id={`ask-${item.id}`}
                className={styles.questionBox}
                value={question}
                maxLength={MAX_QUESTION_LENGTH}
                readOnly={isWriting}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setQuestion(event.target.value)}
              />
              {actionError && <p role="alert" className="problem">{claimText.errors[actionError]}</p>}
              <button type="submit" className="primary wide" disabled={isWriting || !question.trim()}>
                {actionError ? claimText.retry : claimText.ask.send}
              </button>
            </form>
          )}
          <p role="status" className="notice">{isWriting && claimText.ask.thinking}</p>
          <p className="hint">{isSample ? claimText.sample.label : claimText.ask.aiNote}</p>
        </div>
      </div>
    </article>
  );
}
