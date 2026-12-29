"use client";

import { useRef, useState } from "react";
import { MAX_LETTER_LENGTH } from "@/config/limits";
import { CLAIM_TEXT, formatList } from "@/lib/claim-text";
import type { Analysis, ErrorCode } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { planReply } from "@/lib/rules/reply";
import { FlowSteps } from "./FlowSteps";
import styles from "./Reply.module.css";
import { ScreenTop } from "./ScreenTop";
import type { Reply as ReplyText } from "./useClaim";

type Props = {
  language: Language;
  analysis: Analysis;
  reply: ReplyText | null;
  isWriting: boolean;
  error: ErrorCode | null;
  onEdit: (text: string) => void;
  onRetry: () => void;
  onBack: () => void;
  onDelete: () => void;
};

/** Saves the text as a file on this device only. */
function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "haq.txt";
  link.click();
  // Some phones read the file a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Reply({ language, analysis, reply, isWriting, error, onEdit, onRetry, onBack, onDelete }: Props) {
  const text = CLAIM_TEXT[language];
  const words = text.reply;
  const plan = planReply(analysis.decision);
  const { kind } = plan;
  const alsoAsk = plan.kind === "PAPER_REQUEST" ? plan.alsoAskHospital : [];
  const box = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const isLetter = kind !== "EXPLANATION";

  async function copy() {
    try {
      await navigator.clipboard.writeText(reply?.text ?? "");
      setCopied("yes");
    } catch {
      // Some browsers refuse. Selecting the text lets the family copy it by hand.
      box.current?.select();
      setCopied("no");
    }
  }

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} backLabel={text.back} onBack={onBack} />
      <FlowSteps current="next" text={text.flowSteps} />
      <h1 tabIndex={-1}>{words.title[kind]}</h1>
      <p className="intro">{words.help[kind]}</p>
      {isLetter && <p className={styles.safety}>{words.neverSent}</p>}
      {alsoAsk.length > 0 && (
        <p className={styles.hospitalNote}>
          {words.alsoAskHospital(formatList(alsoAsk.map((paper) => text.papers[paper]), language))}
        </p>
      )}

      <p role="status" className="notice">{isWriting ? words.writing : reply && words.ready}</p>
      {isWriting && <progress aria-label={words.writing} />}
      {error && (
        <>
          <p role="alert" className="problem">{text.errors[error]}</p>
          <button type="button" className="primary wide" onClick={onRetry}>{text.retry}</button>
        </>
      )}

      {reply && (
        <section className="card">
          <label className={styles.label} htmlFor="reply-text">{words.label}</label>
          <textarea
            id="reply-text"
            ref={box}
            className={styles.letter}
            lang={isLetter ? "en" : language}
            value={reply.text}
            maxLength={MAX_LETTER_LENGTH * 2}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              onEdit(event.target.value);
              setCopied(null);
            }}
          />
          {isLetter && /\[[^\]]+\]/.test(reply.text) && <p className={styles.blanks}>{words.fillBlanks}</p>}
          <div className={`page-actions ${styles.actions}`}>
            <button type="button" className="primary" onClick={copy}>{words.copy}</button>
            <button type="button" onClick={() => download(reply.text)}>{words.download}</button>
          </div>
          <p role="status" className="notice">{copied && words.copied[copied]}</p>
          {reply.writtenBy === "AI" && <p className="hint">{words.aiNote}</p>}
        </section>
      )}
    </main>
  );
}
