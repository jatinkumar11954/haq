"use client";

import { useState, type ChangeEvent } from "react";
import { MAX_PAGES } from "@/config/limits";
import { CLAIM_TEXT } from "@/lib/claim-text";
import type { CheckStep } from "@/lib/client/check-claim";
import { fileToPages, newPage, PageError, releasePages, type ClaimPage } from "@/lib/client/pages";
import type { ErrorCode } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { Blackout } from "./Blackout";
import { FlowSteps } from "./FlowSteps";
import { ScreenTop } from "./ScreenTop";

const PICKER = "image/jpeg,image/png,application/pdf";

type Props = {
  language: Language;
  pages: ClaimPage[];
  onPages: (update: (pages: ClaimPage[]) => ClaimPage[]) => boolean;
  consent: boolean;
  onConsent: (agreed: boolean) => void;
  step: CheckStep | null;
  error: ErrorCode | null;
  onCheck: () => void;
  onDelete: () => void;
};

export function AddPapers({ language, pages, onPages, consent, onConsent, step, error, onCheck, onDelete }: Props) {
  const text = CLAIM_TEXT[language];
  const [preparing, setPreparing] = useState(false);
  const [fileError, setFileError] = useState<ErrorCode | null>(null);
  const [hiding, setHiding] = useState<ClaimPage | null>(null);
  const busy = preparing || step !== null;
  const problem = fileError ?? error;

  /** Adds pages at the end, or puts them in place of a retaken page. */
  async function pick(event: ChangeEvent<HTMLInputElement>, replace?: ClaimPage) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    if (files.length === 0) return;
    setPreparing(true);
    setFileError(null);
    const added: ClaimPage[] = [];
    try {
      for (const file of files) {
        added.push(...(await fileToPages(file, MAX_PAGES - pages.length - added.length + (replace ? 1 : 0))));
      }
      const isKept = onPages((current) =>
        replace ? current.flatMap((page) => (page.id === replace.id ? added : [page])) : [...current, ...added],
      );
      if (!isKept) releasePages(added);
      else if (replace) releasePages([replace]);
    } catch (reason) {
      releasePages(added);
      setFileError(reason instanceof PageError ? reason.code : "BAD_FILE");
    }
    setPreparing(false);
  }

  function remove(page: ClaimPage) {
    setFileError(null);
    onPages((current) => current.filter(({ id }) => id !== page.id));
    releasePages([page]);
  }

  function check() {
    setFileError(null);
    onCheck();
  }

  if (hiding) {
    return (
      <Blackout
        text={text}
        language={language}
        page={hiding}
        onCancel={() => setHiding(null)}
        onDelete={onDelete}
        onSave={(image) => {
          const covered = newPage(image, hiding.textItems, true);
          const isKept = onPages((current) => current.map((page) => (page.id === hiding.id ? covered : page)));
          releasePages([isKept ? hiding : covered]);
          setHiding(null);
        }}
      />
    );
  }

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} />
      <FlowSteps current="add" text={text.flowSteps} />
      <h1 tabIndex={-1}>{text.addTitle}</h1>
      <p className="intro">{text.addHelp}</p>

      <div className="actions two-up">
        <label className={`button ${busy ? "disabled" : ""}`}>
          {text.camera}
          <input type="file" accept="image/*" capture="environment" disabled={busy} onChange={pick} />
        </label>
        <label className={`button primary ${busy ? "disabled" : ""}`}>
          {text.upload}
          <input type="file" accept={PICKER} multiple disabled={busy} onChange={pick} />
        </label>
      </div>
      <p className="hint">{text.fileHelp}</p>

      <ol className="pages">
        {pages.map((page, index) => (
          <li key={page.id}>
            <div className="card-header">
              <h2>{text.page(index + 1)}</h2>
              {page.blackedOut && <span className="pill pill-good">{text.hidden}</span>}
            </div>
            <img src={page.url} alt={text.page(index + 1)} />
            <div className="page-actions">
              <button type="button" className="small" disabled={busy} onClick={() => setHiding(page)}>{text.hide}</button>
              <label className={`button small ${busy ? "disabled" : ""}`}>
                {text.retake}
                <input type="file" accept={PICKER} disabled={busy} onChange={(event) => pick(event, page)} />
              </label>
              <button type="button" className="small" disabled={busy} onClick={() => remove(page)}>{text.remove}</button>
            </div>
          </li>
        ))}
      </ol>

      {pages.length > 0 && (
        <section className="card">
          <h2>{text.consentTitle}</h2>
          <p>{text.consent}</p>
          <label className="check">
            <input type="checkbox" checked={consent} disabled={busy} onChange={(event) => onConsent(event.target.checked)} />
            <span>{text.agree}</span>
          </label>
        </section>
      )}

      <p role="status" className="notice">
        {preparing && text.preparing}
        {step && text.steps[step]}
      </p>
      {step && <progress aria-label={text.steps[step]} />}
      {problem && <p role="alert" className="problem">{text.errors[problem]}</p>}
      {pages.length > 0 && (
        <button type="button" className="primary wide" disabled={busy || !consent} onClick={check}>
          {error ? text.retry : text.check}
        </button>
      )}
    </main>
  );
}
