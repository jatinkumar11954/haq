"use client";

import { useState, type FormEvent } from "react";
import { MAX_QUESTION_LENGTH } from "@/config/limits";
import { CLAIM_TEXT } from "@/lib/claim-text";
import type { ErrorCode } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import styles from "./Ask.module.css";
import { FlowSteps } from "./FlowSteps";
import { ScreenTop } from "./ScreenTop";
import type { Exchange } from "./useClaim";

type Props = {
  language: Language;
  exchanges: Exchange[];
  /** A sample has saved answers to the example questions only. */
  isSample: boolean;
  isWaiting: boolean;
  error: ErrorCode | null;
  onAsk: (question: string) => Promise<boolean>;
  onBack: () => void;
  onDelete: () => void;
};

/** Questions by text. Answers use only what Haq has already checked. */
export function Ask({ language, exchanges, isSample, isWaiting, error, onAsk, onBack, onDelete }: Props) {
  const text = CLAIM_TEXT[language];
  const words = text.ask;
  const [question, setQuestion] = useState("");
  const suggested = words.examples.filter((example) => isSample || !exchanges.some((exchange) => exchange.question === example));

  async function send(asked: string) {
    setQuestion(asked);
    // The question stays in the box if it fails, so nobody has to type it again.
    if (await onAsk(asked)) setQuestion("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (question.trim() && !isWaiting) void send(question.trim());
  }

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} backLabel={text.back} onBack={onBack} />
      <FlowSteps current="next" text={text.flowSteps} />
      <h1 tabIndex={-1}>{words.title}</h1>
      <p className="intro">{isSample ? text.sample.askHelp : words.help}</p>

      <ol className={styles.talk} aria-live="polite">
        {exchanges.map((exchange, index) => (
          <li key={index} className={styles.exchange}>
            <p className={styles.question}>{exchange.question}</p>
            <p className={styles.answer}>{exchange.answer ?? words.noAnswer}</p>
          </li>
        ))}
      </ol>

      {suggested.length > 0 && (
        <div className={styles.examples}>
          {suggested.map((example) => (
            <button key={example} type="button" disabled={isWaiting} onClick={() => send(example)}>{example}</button>
          ))}
        </div>
      )}

      {!isSample && (
        <form onSubmit={submit} className="card">
          <label className={styles.label} htmlFor="question">{words.label}</label>
          <textarea
            id="question"
            className={styles.box}
            value={question}
            maxLength={MAX_QUESTION_LENGTH}
            readOnly={isWaiting}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setQuestion(event.target.value)}
          />
          {error && <p role="alert" className="problem">{text.errors[error]}</p>}
          <button type="submit" className="primary wide" disabled={isWaiting || !question.trim()}>
            {error ? text.retry : words.send}
          </button>
        </form>
      )}
      <p role="status" className="notice">{isWaiting && words.thinking}</p>
      <p className="hint">{isSample ? text.sample.label : words.aiNote}</p>
    </main>
  );
}
