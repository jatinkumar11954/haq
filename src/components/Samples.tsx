"use client";

import { useState } from "react";
import type { Tone } from "@/config/theme";
import { CLAIM_TEXT } from "@/lib/claim-text";
import { SAMPLE_IDS, type SampleId } from "@/lib/demo/saved-facts";
import type { Language } from "@/lib/i18n";
import { SampleLabel } from "./SampleLabel";

type Props = { language: Language; onOpen: (id: SampleId) => Promise<boolean>; onBack: () => void };

const SAMPLE_TONES: Record<SampleId, Tone> = {
  wrong: "good",
  valid: "bad",
  papers: "info",
  cost: "warn",
};

export function Samples({ language, onOpen, onBack }: Props) {
  const text = CLAIM_TEXT[language];
  const words = text.sample;
  const [status, setStatus] = useState<"idle" | "opening" | "failed">("idle");

  async function open(id: SampleId) {
    setStatus("opening");
    if (!(await onOpen(id))) setStatus("failed");
  }

  return (
    <>
      <SampleLabel language={language} />
      <main lang={language}>
        <header className="top">
          <button type="button" className="small" onClick={onBack}>{text.back}</button>
          <p className="brand" translate="no">Haq</p>
        </header>
        <h1 tabIndex={-1}>{words.title}</h1>
        <p className="intro">{words.help}</p>
        <div className="sample-grid">
          {SAMPLE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="sample-card"
              disabled={status === "opening"}
              onClick={() => open(id)}
            >
              <span className={`pill pill-${SAMPLE_TONES[id]}`}>{words.tags[id]}</span>
              <span className="sample-card-title">{words.names[id]}</span>
            </button>
          ))}
        </div>
        <p role="status" className="notice">{status === "opening" && words.opening}</p>
        {status === "failed" && <p role="alert" className="problem">{words.failed}</p>}
      </main>
    </>
  );
}
