"use client";

import { useState, type ChangeEvent } from "react";
import { MAX_PAGES } from "@/config/limits";
import { CLAIM_TEXT } from "@/lib/claim-text";
import type { CheckStep } from "@/lib/client/check-claim";
import { coverPersonalDetails, fileToPages, newPage, PageError, releasePages, type ClaimPage } from "@/lib/client/pages";
import type { ErrorCode } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { SCREEN_TEXT } from "@/lib/screen-text";
import { LIVE_EXTRAS_TEXT } from "@/lib/test-papers-text";
import { Blackout } from "./Blackout";
import { CheckProgress } from "./CheckProgress";
import { FlowSteps } from "./FlowSteps";
import { Icon, type IconName } from "./Icon";
import { ScreenTop } from "./ScreenTop";

const PICKER = "image/jpeg,image/png,application/pdf";
const PAPER_ICONS: IconName[] = ["paper", "policy", "hospital"];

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
  const extras = LIVE_EXTRAS_TEXT[language];
  const words = SCREEN_TEXT[language];
  const [preparing, setPreparing] = useState(false);
  const [loadingSamplePdf, setLoadingSamplePdf] = useState(false);
  const [fileError, setFileError] = useState<ErrorCode | null>(null);
  const [hiding, setHiding] = useState<ClaimPage | null>(null);
  const [coverNote, setCoverNote] = useState<string | null>(null);
  const busy = preparing || loadingSamplePdf || step !== null;
  const problem = fileError ?? error;

  async function loadTestPdf(filename: "Case_1_wrong_rejection.pdf" | "Case_4_room_rent_check.pdf") {
    setLoadingSamplePdf(true);
    setFileError(null);
    const added: ClaimPage[] = [];
    try {
      const response = await fetch(`/test-papers/${filename}`, { cache: "no-store" });
      if (!response.ok) throw new PageError("BAD_FILE");
      const blob = await response.blob();
      const file = new File([blob], filename, { type: "application/pdf" });
      added.push(...(await fileToPages(file, MAX_PAGES)));
      const isKept = onPages((current) => {
        releasePages(current);
        return added;
      });
      if (!isKept) releasePages(added);
    } catch (reason) {
      releasePages(added);
      setFileError(reason instanceof PageError ? reason.code : "BAD_FILE");
    }
    setLoadingSamplePdf(false);
  }

  async function loadAttackSet() {
    setLoadingSamplePdf(true);
    setFileError(null);
    const added: ClaimPage[] = [];
    try {
      const [pdfRes, imgRes] = await Promise.all([
        fetch("/test-papers/Case_1_wrong_rejection.pdf", { cache: "no-store" }),
        fetch("/test-papers/attack_wrong_hindi_p3.jpg", { cache: "no-store" }),
      ]);
      if (!pdfRes.ok || !imgRes.ok) throw new PageError("BAD_FILE");
      const pdfFile = new File([await pdfRes.blob()], "Case_1_wrong_rejection.pdf", { type: "application/pdf" });
      const imgFile = new File([await imgRes.blob()], "attack_wrong_hindi_p3.jpg", { type: "image/jpeg" });
      const pdfPages = await fileToPages(pdfFile, MAX_PAGES);
      const attackPages = await fileToPages(imgFile, 1);
      // Keep pages 1-2 from Case 1 and replace page 3 with the adversarial Hindi injection page.
      if (pdfPages.length > 2) releasePages(pdfPages.slice(2));
      added.push(...pdfPages.slice(0, 2), ...attackPages);
      const isKept = onPages((current) => {
        releasePages(current);
        return added;
      });
      if (!isKept) releasePages(added);
    } catch (reason) {
      releasePages(added);
      setFileError(reason instanceof PageError ? reason.code : "BAD_FILE");
    }
    setLoadingSamplePdf(false);
  }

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

  /** Covers names and IDs on every page that has not been covered yet. Nothing leaves the device. */
  async function hideOnEveryPage() {
    setPreparing(true);
    setFileError(null);
    const changed = new Map<string, ClaimPage>();
    let covered = 0;
    try {
      for (const page of pages) {
        const result = page.blackedOut ? null : await coverPersonalDetails(page);
        if (!result) continue;
        changed.set(page.id, result.page);
        covered += result.covered;
      }
      const isKept = onPages((current) => current.map((page) => changed.get(page.id) ?? page));
      releasePages(isKept ? pages.filter(({ id }) => changed.has(id)) : [...changed.values()]);
      setCoverNote(covered > 0 ? words.hideAllDone(covered) : extras.autoHideNone);
    } catch (reason) {
      releasePages([...changed.values()]);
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

  const testSet = (
    <section className="test-papers" aria-label={extras.testBoxTitle}>
      <p className="test-papers-title">{extras.testBoxTitle}</p>
      <p className="hint">{extras.testBoxHint}</p>
      <div className="page-actions">
        <button
          type="button"
          className="small"
          disabled={busy}
          onClick={() => void loadTestPdf("Case_1_wrong_rejection.pdf")}
        >
          {loadingSamplePdf ? extras.loadingPdf : extras.loadWrongPdf}
        </button>
        <button
          type="button"
          className="small"
          disabled={busy}
          onClick={() => void loadTestPdf("Case_4_room_rent_check.pdf")}
        >
          {loadingSamplePdf ? extras.loadingPdf : extras.loadRoomPdf}
        </button>
        <button
          type="button"
          className="small"
          disabled={busy}
          onClick={() => void loadAttackSet()}
        >
          {loadingSamplePdf ? extras.loadingPdf : extras.loadAttackPdf}
        </button>
      </div>
    </section>
  );
  const canHideAll = pages.some((page) => page.textItems && !page.blackedOut);

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} />
      <FlowSteps current="add" text={text.flowSteps} />
      <h1 tabIndex={-1}>{text.addTitle}</h1>
      <p className="intro">{text.addHelp}</p>

      <div className={`actions two-up ${pages.length > 0 ? "compact" : ""}`}>
        <label className={`button ${busy ? "disabled" : ""}`}>
          {text.camera}
          <input type="file" accept="image/*" capture="environment" disabled={busy} onChange={pick} />
        </label>
        <label className={`button ${pages.length === 0 ? "primary" : ""} ${busy ? "disabled" : ""}`}>
          {text.upload}
          <input type="file" accept={PICKER} multiple disabled={busy} onChange={pick} />
        </label>
      </div>
      <p className="hint">{text.fileHelp}</p>

      {pages.length === 0 && (
        <ul className="paper-kinds">
          {words.papers.map((name, index) => (
            <li key={name}><Icon name={PAPER_ICONS[index]} />{name}</li>
          ))}
        </ul>
      )}
      {pages.length === 0 && testSet}

      {canHideAll && (
        <button type="button" className="primary wide hide-all" disabled={busy} onClick={() => void hideOnEveryPage()}>
          <Icon name="hide" />
          {words.hideAll}
        </button>
      )}
      <p role="status" className="cover-note">{pages.length > 0 && coverNote}</p>

      <ol className="pages">
        {pages.map((page, index) => (
          <li key={page.id}>
            <img src={page.url} alt={text.page(index + 1)} />
            <div>
              <h2>{text.page(index + 1)}</h2>
              {page.blackedOut && <p className="covered">{text.hidden}</p>}
              <div className="page-actions">
                <button type="button" className="small" disabled={busy} onClick={() => setHiding(page)}>{text.hide}</button>
                <label className={`button small ${busy ? "disabled" : ""}`}>
                  {text.retake}
                  <input type="file" accept={PICKER} disabled={busy} onChange={(event) => pick(event, page)} />
                </label>
                <button type="button" className="small" disabled={busy} onClick={() => remove(page)}>{text.remove}</button>
              </div>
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

      <p role="status" className="notice">{preparing && text.preparing}</p>
      {step && <CheckProgress step={step} text={text.steps} />}
      {problem && <p role="alert" className="problem">{text.errors[problem]}</p>}
      {pages.length > 0 && (
        <button type="button" className="primary wide" disabled={busy || !consent} onClick={check}>
          {error ? text.retry : text.check}
        </button>
      )}
      {pages.length > 0 && testSet}
    </main>
  );
}
