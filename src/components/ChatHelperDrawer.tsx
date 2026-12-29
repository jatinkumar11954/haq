"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_QUESTION_LENGTH } from "@/config/limits";
import { CLAIM_TEXT } from "@/lib/claim-text";
import type { ErrorCode } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import type { Exchange } from "./useClaim";
import styles from "./ChatHelperDrawer.module.css";
import { Icon } from "./Icon";

const DRAWER_LABELS: Record<
  Language,
  { fab: string; close: string; subtitle: string; emptyPrompt: string; placeholder: string }
> = {
  en: {
    fab: "Ask Haq",
    close: "Close helper",
    subtitle: "Answers use only the proven facts from your papers.",
    emptyPrompt: "Tap a quick question below or ask about your checked papers while viewing your proof.",
    placeholder: "Ask a question about these papers…",
  },
  hi: {
    fab: "हक़ से पूछें",
    close: "मदद बंद करें",
    subtitle: "जवाब केवल साबित तथ्यों के आधार पर।",
    emptyPrompt: "सबूत देखते-देखते नीचे कोई सवाल चुनें या इन कागज़ों के बारे में पूछें।",
    placeholder: "इन कागज़ों के बारे में सवाल लिखें…",
  },
  te: {
    fab: "హక్‌ని అడగండి",
    close: "సహాయం మూసివేయండి",
    subtitle: "సమాధానాలు రుజువైన వివరాల ఆధారంగా మాత్రమే.",
    emptyPrompt: "ఆధారాలు చూస్తూనే కింది ప్రశ్నను ఎంచుకోండి లేదా ఈ పేపర్ల గురించి అడగండి.",
    placeholder: "ఈ పేపర్ల గురించి ప్రశ్న అడగండి…",
  },
};

type Props = {
  language: Language;
  exchanges: Exchange[];
  isSample: boolean;
  isWaiting: boolean;
  error: ErrorCode | null;
  onAsk: (question: string) => Promise<boolean>;
};

/** Floating chat helper drawer so families can ask questions while viewing their verdict, proof, or letter. */
export function ChatHelperDrawer({ language, exchanges, isSample, isWaiting, error, onAsk }: Props) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const text = CLAIM_TEXT[language];
  const words = text.ask;
  const labels = DRAWER_LABELS[language];

  const suggested = words.examples.filter(
    (example) => isSample || !exchanges.some((exchange) => exchange.question === example),
  );

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [open, exchanges.length, isWaiting]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(asked: string) {
    setQuestion(asked);
    if (await onAsk(asked)) setQuestion("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (question.trim() && !isWaiting) void send(question.trim());
  }

  return (
    <div className={styles.anchor} lang={language}>
      {open && (
        <section className={styles.drawer} role="dialog" aria-label={words.title}>
          <header className={styles.head}>
            <div>
              <h2 className={styles.title}>{words.title}</h2>
              <p className={styles.subtitle}>{isSample ? text.sample.askHelp : labels.subtitle}</p>
            </div>
            <button type="button" className={`small ${styles.closeBtn}`} onClick={() => setOpen(false)}>
              {labels.close}
            </button>
          </header>

          <div className={styles.thread} aria-live="polite">
            {exchanges.length === 0 ? (
              <p className={styles.empty}>{labels.emptyPrompt}</p>
            ) : (
              <ol className={styles.list}>
                {exchanges.map((exchange, index) => (
                  <li key={index} className={styles.turn}>
                    <p className={styles.userBubble}>{exchange.question}</p>
                    <p className={styles.botBubble}>{exchange.answer ?? words.noAnswer}</p>
                  </li>
                ))}
              </ol>
            )}
            {isWaiting && <p role="status" className={styles.thinking}>{words.thinking}</p>}
            <div ref={endRef} />
          </div>

          {suggested.length > 0 && (
            <div className={styles.chips}>
              {suggested.map((example) => (
                <button
                  key={example}
                  type="button"
                  className={styles.chip}
                  disabled={isWaiting}
                  onClick={() => void send(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          )}

          {!isSample && (
            <form onSubmit={submit} className={styles.form}>
              <label className="visually-hidden" htmlFor="haq-drawer-question">{words.label}</label>
              <input
                id="haq-drawer-question"
                type="text"
                className={styles.input}
                placeholder={labels.placeholder}
                value={question}
                maxLength={MAX_QUESTION_LENGTH}
                readOnly={isWaiting}
                autoComplete="off"
                onChange={(event) => setQuestion(event.target.value)}
              />
              <button type="submit" className="primary small" disabled={isWaiting || !question.trim()}>
                {error ? text.retry : words.send}
              </button>
            </form>
          )}
          {error && <p role="alert" className={styles.error}>{text.errors[error]}</p>}
        </section>
      )}

      <button
        type="button"
        className={`primary ${styles.fab}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Icon name="chat" />
        <span className={styles.fabLabel}>{labels.fab}</span>
        {exchanges.length > 0 && <span className={styles.badge}>{exchanges.length}</span>}
      </button>
    </div>
  );
}
