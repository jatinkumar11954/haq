"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { VERDICT_TONES } from "@/config/theme";
import { CLAIM_TEXT, formatMoney } from "@/lib/claim-text";
import { askQuestion, requestLetter } from "@/lib/client/ask-server";
import { checkClaim, type CheckStep } from "@/lib/client/check-claim";
import { openSample } from "@/lib/client/open-sample";
import { releasePages, type ClaimPage } from "@/lib/client/pages";
import { sampleAnswer, sampleReply } from "@/lib/demo/replies";
import { writeExplanation } from "@/lib/explanation";
import type { ErrorCode } from "@/lib/facts";
import { fixedAnswer } from "@/lib/fixed-answers";
import {
  caseProofCounts,
  createDemoShiftQueue,
  filterDeskCases,
  summarizeDesk,
  type DeskFilter,
  type DeskStage,
  type HospitalCase,
} from "@/lib/hospital-desk";
import { HOSPITAL_TEXT } from "@/lib/hospital-text";
import { HOME_TEXT, LANGUAGES, type Language } from "@/lib/i18n";
import { planReply } from "@/lib/rules/reply";
import { AddPapers } from "@/components/AddPapers";
import { CaseInspector } from "./CaseInspector";
import { HospitalTools } from "./HospitalTools";
import styles from "./HospitalDesk.module.css";
import "@/app/claim.css";

const FILTERS: DeskFilter[] = ["ALL", "LOOKS_WRONG", "COST_WARNING", "NEED_MORE_PAPERS", "LOOKS_VALID"];

export function HospitalDesk() {
  const [language, setLanguage] = useState<Language>("en");
  const [cases, setCases] = useState<HospitalCase[]>(() => createDemoShiftQueue());
  const [selectedId, setSelectedId] = useState<string | null>("sample-wrong");
  const [filter, setFilter] = useState<DeskFilter>("ALL");
  const [search, setSearch] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [loadingPagesFor, setLoadingPagesFor] = useState<string | null>(null);
  const [pagesErrorFor, setPagesErrorFor] = useState<string | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [actionError, setActionError] = useState<ErrorCode | null>(null);

  // Live upload mode inside the hospital desk (ephemeral browser memory only).
  const [uploadingLive, setUploadingLive] = useState(false);
  const [livePages, setLivePages] = useState<ClaimPage[]>([]);
  const [liveConsent, setLiveConsent] = useState(false);
  const [liveStep, setLiveStep] = useState<CheckStep | null>(null);
  const [liveError, setLiveError] = useState<ErrorCode | null>(null);
  const liveCounter = useRef(0);

  const running = useRef<AbortController | null>(null);
  const latestCases = useRef(cases);
  const latestLivePages = useRef(livePages);

  useEffect(() => {
    latestCases.current = cases;
  }, [cases]);

  useEffect(() => {
    latestLivePages.current = livePages;
  }, [livePages]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const clearDesk = useCallback(() => {
    running.current?.abort();
    for (const item of latestCases.current) releasePages(item.pages);
    releasePages(latestLivePages.current);
    setCases([]);
    setSelectedId(null);
    setLivePages([]);
    setLiveConsent(false);
    setLiveStep(null);
    setLiveError(null);
    setUploadingLive(false);
    setIsWriting(false);
    setActionError(null);
    setStatusMessage(HOSPITAL_TEXT[language].caseClearedNotice);
  }, [language]);

  useEffect(() => {
    const clearOnClose = () => {
      flushSync(() => {
        running.current?.abort();
        for (const item of latestCases.current) releasePages(item.pages);
        releasePages(latestLivePages.current);
        setCases([]);
        setLivePages([]);
      });
    };
    window.addEventListener("pagehide", clearOnClose);
    return () => {
      window.removeEventListener("pagehide", clearOnClose);
      for (const item of latestCases.current) releasePages(item.pages);
      releasePages(latestLivePages.current);
    };
  }, []);

  const claimText = CLAIM_TEXT[language];
  const deskText = HOSPITAL_TEXT[language];

  const titleOf = useCallback(
    (item: HospitalCase) => {
      if (item.sampleId) return CLAIM_TEXT[language].sample.names[item.sampleId];
      const num = Number(item.token.replace("LIVE-", "")) || 1;
      return HOSPITAL_TEXT[language].liveCaseTitle(num);
    },
    [language],
  );

  const kpis = summarizeDesk(cases);
  const visibleCases = filterDeskCases(cases, filter, search, titleOf);
  const activeCase = visibleCases.find((item) => item.id === selectedId) ?? visibleCases[0] ?? null;
  const hasSamples = cases.some((item) => item.sampleId !== null);

  function loadDemoCases() {
    running.current?.abort();
    for (const item of cases) releasePages(item.pages);
    const fresh = createDemoShiftQueue();
    setCases(fresh);
    setSelectedId(fresh[0]?.id ?? null);
    setFilter("ALL");
    setSearch("");
    setStatusMessage(null);
  }

  const loadSamplePages = useCallback(async (id: string) => {
    const target = latestCases.current.find((item) => item.id === id);
    if (!target || !target.sampleId || target.pagesLoaded) return;
    setLoadingPagesFor(id);
    setPagesErrorFor(null);
    const opened = await openSample(target.sampleId).catch(() => null);
    setLoadingPagesFor(null);
    if (!opened) {
      setPagesErrorFor(id);
      return;
    }
    setCases((current) =>
      current.map((item) => (item.id === id ? { ...item, pages: opened.pages, pagesLoaded: true } : item)),
    );
  }, []);

  const updateStage = useCallback((id: string, stage: DeskStage) => {
    setCases((current) => current.map((item) => (item.id === id ? { ...item, stage } : item)));
  }, []);

  const prepareReply = useCallback(
    async (id: string) => {
      const target = latestCases.current.find((item) => item.id === id);
      if (!target) return;
      const { analysis } = target;
      setActionError(null);
      if (target.sampleId) {
        const text = sampleReply(analysis, language);
        setCases((current) =>
          current.map((item) => (item.id === id ? { ...item, reply: { text, writtenBy: "TEMPLATE" } } : item)),
        );
        return;
      }
      if (planReply(analysis.decision).kind === "EXPLANATION") {
        const text = writeExplanation(analysis, language);
        setCases((current) =>
          current.map((item) => (item.id === id ? { ...item, reply: { text, writtenBy: "FAMILY_NOTE" } } : item)),
        );
        return;
      }
      running.current?.abort();
      running.current = new AbortController();
      setIsWriting(true);
      const outcome = await requestLetter(analysis, running.current.signal);
      if (running.current.signal.aborted) return;
      setIsWriting(false);
      if ("error" in outcome) {
        setActionError(outcome.error);
      } else {
        setCases((current) =>
          current.map((item) =>
            item.id === id ? { ...item, reply: { text: outcome.letter, writtenBy: outcome.writtenBy } } : item,
          ),
        );
      }
    },
    [language],
  );

  const editReply = useCallback((id: string, text: string) => {
    setCases((current) =>
      current.map((item) => (item.id === id && item.reply ? { ...item, reply: { ...item.reply, text } } : item)),
    );
  }, []);

  const askCaseQuestion = useCallback(
    async (id: string, question: string): Promise<boolean> => {
      const target = latestCases.current.find((item) => item.id === id);
      if (!target) return false;
      setActionError(null);
      const localAnswer = target.sampleId
        ? sampleAnswer(target.sampleId, target.analysis, question, language)
        : fixedAnswer(target.analysis, question, language);
      if (target.sampleId || localAnswer) {
        setCases((current) =>
          current.map((item) =>
            item.id === id ? { ...item, exchanges: [...item.exchanges, { question, answer: localAnswer }] } : item,
          ),
        );
        return true;
      }
      running.current?.abort();
      running.current = new AbortController();
      setIsWriting(true);
      const outcome = await askQuestion(target.analysis, question, language, running.current.signal);
      if (running.current.signal.aborted) return false;
      setIsWriting(false);
      if ("error" in outcome) {
        setActionError(outcome.error);
        return false;
      }
      setCases((current) =>
        current.map((item) =>
          item.id === id ? { ...item, exchanges: [...item.exchanges, { question, answer: outcome.answer }] } : item,
        ),
      );
      return true;
    },
    [language],
  );

  async function runLiveCheck() {
    running.current?.abort();
    running.current = new AbortController();
    const signal = running.current.signal;
    setLiveError(null);
    const started = performance.now();
    const outcome = await checkClaim(livePages, (step) => !signal.aborted && setLiveStep(step), signal);
    if (signal.aborted) return;
    if ("error" in outcome) {
      setLiveStep(null);
      setLiveError(outcome.error);
      return;
    }
    const seconds = Math.max(1, Math.round((performance.now() - started) / 1000));
    liveCounter.current += 1;
    const newId = `live-${liveCounter.current}`;
    const liveCase: HospitalCase = {
      id: newId,
      token: `LIVE-${liveCounter.current}`,
      departmentKey: "liveDesk",
      sampleId: null,
      seconds,
      analysis: outcome.analysis,
      pages: livePages,
      pagesLoaded: true,
      reply: null,
      exchanges: [],
      stage: "NEW",
    };
    setCases((current) => [liveCase, ...current]);
    setSelectedId(newId);
    setFilter("ALL");
    setSearch("");
    setLivePages([]);
    setLiveConsent(false);
    setLiveStep(null);
    setLiveError(null);
    setUploadingLive(false);
    setStatusMessage(null);
  }

  function cancelLiveUpload() {
    running.current?.abort();
    releasePages(livePages);
    setLivePages([]);
    setLiveConsent(false);
    setLiveStep(null);
    setLiveError(null);
    setUploadingLive(false);
  }

  if (uploadingLive) {
    return (
      <div lang={language}>
        <div className={styles.liveSubBar}>
          <button type="button" className="small" onClick={cancelLiveUpload}>
            {deskText.backToDesk}
          </button>
          <span className={styles.privacyChip}>{deskText.privacyBadge}</span>
        </div>
        <AddPapers
          language={language}
          pages={livePages}
          onPages={(update) => {
            setLivePages(update);
            setLiveError(null);
            return true;
          }}
          consent={liveConsent}
          onConsent={setLiveConsent}
          step={liveStep}
          error={liveError}
          onCheck={runLiveCheck}
          onDelete={cancelLiveUpload}
        />
      </div>
    );
  }

  return (
    <div lang={language} className={styles.shell}>
      <a href="#desk-workspace" className="skip-link">{deskText.skipToContent}</a>

      {hasSamples && (
        <aside className={styles.demoRibbon}>
          {deskText.demoBanner}
        </aside>
      )}

      <header className={styles.topBar}>
        <div className={styles.topBarInner}>
          <div className={styles.brandGroup}>
            <Link href="/" className={styles.brandLink} translate="no">Haq</Link>
            <span className={styles.deskBadge}>{deskText.title}</span>
          </div>

          <nav aria-label="Desk controls" className={styles.topActions}>
            <fieldset className={styles.langSwitch}>
              <legend className="visually-hidden">{HOME_TEXT[language].chooseLanguage}</legend>
              {LANGUAGES.map(({ code, name }) => (
                <label key={code} lang={code}>
                  <input
                    type="radio"
                    name="desk-language"
                    value={code}
                    checked={language === code}
                    onChange={() => setLanguage(code)}
                  />
                  {name}
                </label>
              ))}
            </fieldset>

            <Link href="/" className="button-link small">{deskText.familyView}</Link>
            <button
              type="button"
              className="primary small"
              onClick={() => setUploadingLive(true)}
            >
              {deskText.newLiveCase}
            </button>
            <button
              type="button"
              className="small delete-btn"
              onClick={clearDesk}
            >
              {deskText.clearDesk}
            </button>
          </nav>
        </div>
      </header>

      <main id="desk-workspace" className={styles.deskMain}>
        <section className={styles.heroHeader}>
          <div>
            <h1 tabIndex={-1} className={styles.deskTitle}>{deskText.title}</h1>
            <p className={styles.deskSubtitle}>{deskText.subtitle}</p>
          </div>
          <p className={styles.privacyChip}>{deskText.privacyBadge}</p>
        </section>

        <section className={styles.kpiGrid} aria-label="Shift summary">
          <button
            type="button"
            className={`${styles.kpiCard} ${styles.kpiGood} ${filter === "LOOKS_WRONG" ? styles.kpiActive : ""}`}
            onClick={() => setFilter(filter === "LOOKS_WRONG" ? "ALL" : "LOOKS_WRONG")}
          >
            <span className={styles.kpiLabel}>{deskText.kpis.wrongful}</span>
            <span className={`${styles.kpiValue} tabular`}>{kpis.wrongfulDenials}</span>
          </button>

          <button
            type="button"
            className={`${styles.kpiCard} ${styles.kpiWarn} ${filter === "COST_WARNING" ? styles.kpiActive : ""}`}
            onClick={() => setFilter(filter === "COST_WARNING" ? "ALL" : "COST_WARNING")}
          >
            <span className={styles.kpiLabel}>{deskText.kpis.costWarnings}</span>
            <span className={`${styles.kpiValue} tabular`}>{kpis.costWarnings}</span>
            {kpis.avoidableSavingsPaise > 0 ? (
              <span className={`${styles.kpiNote} tabular`}>
                {deskText.kpis.savingsNote(formatMoney(kpis.avoidableSavingsPaise, language))}
              </span>
            ) : kpis.flaggedExposurePaise > 0 ? (
              <span className={`${styles.kpiNote} tabular`}>
                {deskText.kpis.exposureNote(formatMoney(kpis.flaggedExposurePaise, language))}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            className={`${styles.kpiCard} ${styles.kpiInfo} ${filter === "NEED_MORE_PAPERS" ? styles.kpiActive : ""}`}
            onClick={() => setFilter(filter === "NEED_MORE_PAPERS" ? "ALL" : "NEED_MORE_PAPERS")}
          >
            <span className={styles.kpiLabel}>{deskText.kpis.missingPapers}</span>
            <span className={`${styles.kpiValue} tabular`}>{kpis.missingPapers}</span>
          </button>

          <button
            type="button"
            className={`${styles.kpiCard} ${styles.kpiBad} ${filter === "LOOKS_VALID" ? styles.kpiActive : ""}`}
            onClick={() => setFilter(filter === "LOOKS_VALID" ? "ALL" : "LOOKS_VALID")}
          >
            <span className={styles.kpiLabel}>{deskText.kpis.validDenials}</span>
            <span className={`${styles.kpiValue} tabular`}>{kpis.validDenials}</span>
          </button>
        </section>

        <section className={styles.toolbar} aria-label={deskText.filtersLabel}>
          <div className={styles.filterGroup} role="group" aria-label={deskText.filtersLabel}>
            {FILTERS.map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={filter === kind}
                className={`${styles.filterChip} ${filter === kind ? styles.filterChipActive : ""}`}
                onClick={() => setFilter(kind)}
              >
                {deskText.filters[kind]}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <label htmlFor="desk-search" className="visually-hidden">{deskText.searchLabel}</label>
            <input
              id="desk-search"
              type="search"
              className={styles.searchInput}
              value={search}
              placeholder={deskText.searchPlaceholder}
              autoComplete="off"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </section>

        {statusMessage && <p role="status" className="notice">{statusMessage}</p>}

        {visibleCases.length === 0 ? (
          <section className="card">
            <p>{deskText.emptyQueue}</p>
            <div className="page-actions">
              <button type="button" className="primary small" onClick={loadDemoCases}>
                {deskText.resetDemo}
              </button>
              <button type="button" className="small" onClick={() => setUploadingLive(true)}>
                {deskText.newLiveCase}
              </button>
            </div>
          </section>
        ) : (
          <div className={styles.workspace}>
            <div className={styles.leftColumn}>
              <section className={styles.queuePanel} aria-labelledby="queue-heading">
                <div className={styles.queueHeader}>
                  <h2 id="queue-heading" className={styles.queueHeading}>
                    {deskText.queueTitle(visibleCases.length, cases.length)}
                  </h2>
                </div>

                <ul className={styles.queueList}>
                  {visibleCases.map((item) => {
                    const selected = activeCase?.id === item.id;
                    const { decision } = item.analysis;
                    const tone = decision.basis === "ROOM_WITHIN_LIMIT" ? "good" : VERDICT_TONES[decision.verdict];
                    const proof = caseProofCounts(item);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-current={selected ? "true" : undefined}
                          className={`${styles.queueItem} ${selected ? styles.queueItemActive : ""}`}
                          onClick={() => {
                            setSelectedId(item.id);
                            setActionError(null);
                            // On a phone the case opens below the list, so take the reader to it.
                            if (!window.matchMedia("(min-width: 64rem)").matches) {
                              requestAnimationFrame(() => document.getElementById("desk-case")?.scrollIntoView({ block: "start" }));
                            }
                          }}
                        >
                          <div className={styles.queueItemTop}>
                            <span className={`${styles.token} tabular`}>{item.token}</span>
                            <span className={`pill pill-${tone}`}>
                              {claimText.verdicts[decision.basis]}
                            </span>
                          </div>
                          <span className={styles.queueTitle}>{titleOf(item)}</span>
                          <span className={styles.queueMeta}>
                            <span>{deskText.departments[item.departmentKey]}</span>
                            <span className="tabular">{proof.proven}/{proof.checked}</span>
                          </span>
                          <span className={styles.queueStage}>{deskText.stages[item.stage]}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <figure className={styles.deskArtCard}>
                <img
                  src="/images/hospital-privacy.png"
                  alt={deskText.privacyBadge}
                  width={1280}
                  height={720}
                  loading="lazy"
                  className={styles.deskArtImg}
                />
                <figcaption className={styles.deskArtCaption}>
                  <strong>{deskText.privacyBadge}</strong>
                  <span>{deskText.subtitle}</span>
                </figcaption>
              </figure>
            </div>

            {activeCase && (
              <div id="desk-case" className={styles.caseSlot}>
              <CaseInspector
                key={`${activeCase.id}-${language}`}
                item={activeCase}
                title={titleOf(activeCase)}
                language={language}
                isLoadingPages={loadingPagesFor === activeCase.id}
                pagesError={pagesErrorFor === activeCase.id}
                isWriting={isWriting}
                actionError={actionError}
                onLoadPages={loadSamplePages}
                onStageChange={updateStage}
                onPrepareReply={prepareReply}
                onEditReply={editReply}
                onAsk={askCaseQuestion}
              />
              </div>
            )}
          </div>
        )}

        <HospitalTools language={language} activeCase={activeCase} />
      </main>
    </div>
  );
}
