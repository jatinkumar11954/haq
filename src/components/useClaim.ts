import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { askQuestion, requestLetter } from "@/lib/client/ask-server";
import { checkClaim, type CheckStep } from "@/lib/client/check-claim";
import { openSample } from "@/lib/client/open-sample";
import { releasePages, type ClaimPage } from "@/lib/client/pages";
import { writeExplanation } from "@/lib/explanation";
import { sampleAnswer, sampleReply } from "@/lib/demo/replies";
import type { SampleId } from "@/lib/demo/saved-facts";
import type { Analysis, ErrorCode } from "@/lib/facts";
import { fixedAnswer } from "@/lib/fixed-answers";
import type { Language } from "@/lib/i18n";
import { planReply } from "@/lib/rules/reply";

export type Screen = "home" | "samples" | "add" | "result" | "reply" | "ask";
export type Reply = { text: string; writtenBy: "AI" | "TEMPLATE" | "FAMILY_NOTE" };
export type Exchange = { question: string; answer: string | null };

type Claim = {
  pages: ClaimPage[];
  consent: boolean;
  step: CheckStep | null;
  /** Set while a saved sample is open. A sample never contacts the AI. */
  sample: SampleId | null;
  result: { analysis: Analysis; seconds: number | null } | null;
  reply: Reply | null;
  exchanges: Exchange[];
  isWriting: boolean;
  error: ErrorCode | null;
};

const NO_CLAIM: Claim = { pages: [], consent: false, step: null, sample: null, result: null, reply: null, exchanges: [], isWriting: false, error: null };

/** Holds the whole claim in memory, and nowhere else, until it is deleted or the page closes. */
export function useClaim(language: Language) {
  const [screen, setScreen] = useState<Screen>("home");
  const [claim, setClaim] = useState<Claim>(NO_CLAIM);
  /** Goes up on every delete, so that work started for a deleted claim is recognised and dropped. */
  const [claimNumber, setClaimNumber] = useState(0);
  const latestClaim = useRef(0);
  const latestPages = useRef(claim.pages);
  const running = useRef<AbortController | null>(null);
  const change = (changes: Partial<Claim>) => setClaim((current) => ({ ...current, ...changes }));

  useEffect(() => {
    latestPages.current = claim.pages;
  }, [claim.pages]);

  useEffect(() => {
    // A browser may keep a closed page in its back-forward memory. flushSync clears the claim before that.
    const clearNow = () => flushSync(deleteClaim);
    window.addEventListener("pagehide", clearNow);
    return () => {
      window.removeEventListener("pagehide", clearNow);
      releasePages(latestPages.current);
    };
  }, []);

  function deleteClaim() {
    running.current?.abort();
    releasePages(latestPages.current);
    latestClaim.current += 1;
    setClaimNumber(latestClaim.current);
    setClaim(NO_CLAIM);
    setScreen("home");
  }

  /** Stops earlier work, and gives new work a signal that also fires on delete or when leaving a screen. */
  function startWork(): AbortSignal {
    running.current?.abort();
    running.current = new AbortController();
    return running.current.signal;
  }

  /** Returns false when the claim was deleted while the pages were being prepared. */
  function updatePages(update: (pages: ClaimPage[]) => ClaimPage[]): boolean {
    if (claimNumber !== latestClaim.current) return false;
    setClaim((current) => ({ ...current, pages: update(current.pages), error: null }));
    return true;
  }

  async function check() {
    const signal = startWork();
    change({ error: null });
    const started = performance.now();
    const outcome = await checkClaim(claim.pages, (step) => !signal.aborted && change({ step }), signal);
    if (signal.aborted) return;
    if ("error" in outcome) {
      change({ step: null, error: outcome.error });
      return;
    }
    const seconds = Math.max(1, Math.round((performance.now() - started) / 1000));
    change({ step: null, result: { analysis: outcome.analysis, seconds }, reply: null, exchanges: [] });
    setScreen("result");
  }

  /** Returns false if the sample could not be opened. */
  async function trySample(sample: SampleId): Promise<boolean> {
    const signal = startWork();
    const opened = await openSample(sample).catch(() => null);
    if (signal.aborted) {
      if (opened) releasePages(opened.pages);
      return true;
    }
    if (!opened) return false;
    change({ sample, pages: opened.pages, result: { analysis: opened.analysis, seconds: null } });
    setScreen("result");
    return true;
  }

  function leaveSample() {
    deleteClaim();
    setScreen("add");
  }

  async function writeReply() {
    if (!claim.result) return;
    const { analysis } = claim.result;
    setScreen("reply");
    if (claim.reply) return;
    if (claim.sample) {
      change({ reply: { text: sampleReply(analysis, language), writtenBy: "TEMPLATE" } });
      return;
    }
    if (planReply(analysis.decision).kind === "EXPLANATION") {
      change({ reply: { text: writeExplanation(analysis, language), writtenBy: "FAMILY_NOTE" } });
      return;
    }
    const signal = startWork();
    change({ isWriting: true, error: null });
    const outcome = await requestLetter(analysis, signal);
    if (signal.aborted) return;
    if ("error" in outcome) change({ isWriting: false, error: outcome.error });
    else change({ isWriting: false, reply: { text: outcome.letter, writtenBy: outcome.writtenBy } });
  }

  /** Returns true when the question was answered, so the screen can empty its box. */
  async function ask(question: string): Promise<boolean> {
    if (!claim.result) return false;
    const { analysis } = claim.result;
    const answer = claim.sample ? sampleAnswer(claim.sample, analysis, question, language) : fixedAnswer(analysis, question, language);
    if (claim.sample || answer) {
      setClaim((current) => ({ ...current, exchanges: [...current.exchanges, { question, answer }] }));
      return true;
    }
    const signal = startWork();
    change({ isWriting: true, error: null });
    const outcome = await askQuestion(analysis, question, language, signal);
    if (signal.aborted) return false;
    if ("error" in outcome) {
      change({ isWriting: false, error: outcome.error });
      return false;
    }
    setClaim((current) => ({ ...current, isWriting: false, exchanges: [...current.exchanges, { question, answer: outcome.answer }] }));
    return true;
  }

  /** Leaves a screen. Stops anything it was waiting for. */
  function goTo(next: Screen) {
    running.current?.abort();
    change({ step: null, isWriting: false, error: null });
    setScreen(next);
  }

  return {
    ...claim,
    screen,
    goTo,
    updatePages,
    setConsent: (consent: boolean) => change({ consent }),
    editReply: (text: string) => setClaim((current) => (current.reply ? { ...current, reply: { ...current.reply, text } } : current)),
    check,
    trySample,
    leaveSample,
    writeReply,
    ask,
    deleteClaim,
  };
}
