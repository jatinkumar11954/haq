"use client";

import { useState } from "react";
import { MODELS, PROOF_THRESHOLD } from "@/config/models";
import { formatDate, formatMoney, formatPercent } from "@/lib/claim-text";
import type { HospitalCase } from "@/lib/hospital-desk";
import { simulateRenewalGrace, simulateRoomRent, simulateWaitingPeriod } from "@/lib/hospital-tools";
import { HOSPITAL_TOOLS_TEXT } from "@/lib/hospital-tools-text";
import type { Language } from "@/lib/i18n";
import { LIVE_EXTRAS_TEXT } from "@/lib/test-papers-text";
import styles from "./HospitalTools.module.css";

type HealthState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "ok"; ms: number }
  | { status: "fail" };

export function HospitalTools({ language, activeCase }: { language: Language; activeCase?: HospitalCase | null }) {
  const text = HOSPITAL_TOOLS_TEXT[language];
  const extras = LIVE_EXTRAS_TEXT[language];
  const [syncedToken, setSyncedToken] = useState<string | null>(null);

  // Room-rent simulator defaults to Case 4 numbers so coordinators can tweak them live.
  const [sumInsured, setSumInsured] = useState("500000");
  const [limitPercent, setLimitPercent] = useState("1");
  const [roomRent, setRoomRent] = useState("8000");
  const [stayDays, setStayDays] = useState("3");
  const [reducedCharges, setReducedCharges] = useState("200000");
  const [exemptCharges, setExemptCharges] = useState("60000");

  // Waiting-period calculator defaults to Case 1 dates.
  const [policyStart, setPolicyStart] = useState("2023-03-10");
  const [admissionDate, setAdmissionDate] = useState("2026-10-04");
  const [requiredMonths, setRequiredMonths] = useState("24");
  const [renewalDue, setRenewalDue] = useState("2025-03-10");
  const [renewalPaid, setRenewalPaid] = useState("2025-03-25");
  const [graceDays, setGraceDays] = useState("30");

  const [health, setHealth] = useState<HealthState>({ status: "idle" });

  const roomResult = simulateRoomRent({
    sumInsuredRupees: Number(sumInsured),
    limitPercent: Number(limitPercent),
    roomRentRupees: Number(roomRent),
    stayDays: Number(stayDays),
    reducedChargesRupees: Number(reducedCharges),
    exemptChargesRupees: Number(exemptCharges),
  });

  const waitResult = simulateWaitingPeriod(policyStart, admissionDate, Number(requiredMonths));
  const graceResult = simulateRenewalGrace(renewalDue, renewalPaid, Number(graceDays));

  function loadActiveCase() {
    if (!activeCase) return;
    const { facts } = activeCase.analysis;
    if (facts.policyStart.state === "PROVEN" && facts.policyStart.value) {
      setPolicyStart(facts.policyStart.value);
    }
    if (facts.admissionDate.state === "PROVEN" && facts.admissionDate.value) {
      setAdmissionDate(facts.admissionDate.value);
    }
    if (facts.requiredMonths.state === "PROVEN" && facts.requiredMonths.value) {
      setRequiredMonths(facts.requiredMonths.value);
    }
    if (facts.sumInsured.state === "PROVEN" && facts.sumInsured.value) {
      const si = Math.round(Number(facts.sumInsured.value));
      if (si > 0) setSumInsured(String(si));
    }
    if (facts.roomLimit.state === "PROVEN" && facts.roomLimit.value) {
      const pct = Number(facts.roomLimit.value.replace("%", "").trim());
      if (Number.isFinite(pct) && pct > 0 && pct <= 100) setLimitPercent(String(pct));
    }
    if (facts.roomRent.state === "PROVEN" && facts.roomRent.value) {
      const rent = Math.round(Number(facts.roomRent.value));
      if (rent > 0) setRoomRent(String(rent));
    }
    if (facts.stayDays.state === "PROVEN" && facts.stayDays.value) {
      setStayDays(facts.stayDays.value);
    }
    if (facts.billLines.length > 0) {
      const reduced = facts.billLines
        .filter((l) => l.state === "PROVEN" && l.kind === "reduced" && l.value)
        .reduce((sum, l) => sum + Number(l.value), 0);
      const exempt = facts.billLines
        .filter((l) => l.state === "PROVEN" && l.kind === "not_reduced" && l.value)
        .reduce((sum, l) => sum + Number(l.value), 0);
      if (reduced > 0) setReducedCharges(String(Math.round(reduced)));
      if (exempt >= 0 && facts.billLines.some((l) => l.state === "PROVEN" && l.kind === "not_reduced")) {
        setExemptCharges(String(Math.round(exempt)));
      }
    }
    setSyncedToken(activeCase.token);
  }

  async function pingHealth() {
    setHealth({ status: "checking" });
    const started = performance.now();
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) {
        setHealth({ status: "fail" });
        return;
      }
      const data = (await response.json()) as { status?: string };
      const ms = Math.max(1, Math.round(performance.now() - started));
      setHealth(data.status === "ok" ? { status: "ok", ms } : { status: "fail" });
    } catch {
      setHealth({ status: "fail" });
    }
  }

  return (
    <section className={styles.wrap} aria-labelledby="hospital-tools-heading">
      <div className={styles.head}>
        <div className={styles.headRow}>
          <div>
            <h2 id="hospital-tools-heading">{text.sectionTitle}</h2>
            <p className={styles.subtitle}>{text.sectionSubtitle}</p>
          </div>
          {activeCase && (
            <button type="button" className="small" onClick={loadActiveCase}>
              {extras.loadCaseIntoCalc(activeCase.token)}
            </button>
          )}
        </div>
        {syncedToken && (
          <p role="status" className={styles.syncNotice}>
            {extras.loadedCaseNote(syncedToken)}
          </p>
        )}
      </div>

      <div className={styles.grid}>
        {/* Tool 1: Live Pre-Admission Room-Rent & Proportionate Deduction Simulator */}
        <article className={styles.toolCard}>
          <h3 className={styles.toolTitle}>{text.roomSim.title}</h3>
          <p className={styles.toolSub}>{text.roomSim.subtitle}</p>

          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>{text.roomSim.sumInsured}</span>
              <input
                type="number"
                inputMode="numeric"
                min={10000}
                step={50000}
                value={sumInsured}
                onChange={(e) => setSumInsured(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.roomSim.limitPercent}</span>
              <input
                type="number"
                inputMode="decimal"
                min={0.25}
                max={100}
                step={0.25}
                value={limitPercent}
                onChange={(e) => setLimitPercent(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.roomSim.roomRent}</span>
              <input
                type="number"
                inputMode="numeric"
                min={500}
                step={500}
                value={roomRent}
                onChange={(e) => setRoomRent(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.roomSim.stayDays}</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={365}
                value={stayDays}
                onChange={(e) => setStayDays(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.roomSim.reducedCharges}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={5000}
                value={reducedCharges}
                onChange={(e) => setReducedCharges(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.roomSim.exemptCharges}</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={5000}
                value={exemptCharges}
                onChange={(e) => setExemptCharges(e.target.value)}
              />
            </label>
          </div>

          {roomResult ? (
            <div className={styles.outputBox}>
              <dl className={styles.metricList}>
                <div>
                  <dt>{text.roomSim.dailyLimit}</dt>
                  <dd className="tabular">{formatMoney(roomResult.limitPerDayPaise, language)}</dd>
                </div>
                <div>
                  <dt>{text.roomSim.payableRatio}</dt>
                  <dd className="tabular">
                    {roomResult.isOverLimit
                      ? formatPercent(roomResult.limitPerDayPaise, roomResult.rentPerDayPaise, language)
                      : "100%"}
                  </dd>
                </div>
                <div className={styles.highlightRow}>
                  <dt>{text.roomSim.familyShare}</dt>
                  <dd className="tabular">{formatMoney(roomResult.familyPaise, language)}</dd>
                </div>
                <div>
                  <dt>{text.roomSim.insurerShare}</dt>
                  <dd className="tabular">{formatMoney(roomResult.insurerPaise, language)}</dd>
                </div>
                <div>
                  <dt>{text.roomSim.totalBill}</dt>
                  <dd className="tabular">{formatMoney(roomResult.totalPaise, language)}</dd>
                </div>
              </dl>

              {roomResult.roomSwitchSavingsPaise > 0 ? (
                <p className={styles.goodCallout}>
                  {text.roomSim.savingsCallout(
                    formatMoney(roomResult.roomSwitchSavingsPaise, language),
                    formatMoney(roomResult.limitPerDayPaise, language),
                  )}
                </p>
              ) : (
                <p className={styles.goodCallout}>{text.roomSim.withinLimitNote}</p>
              )}
            </div>
          ) : (
            <p className="hint">{text.roomSim.invalidInput}</p>
          )}
        </article>

        {/* Tool 2: Live Waiting-Period Continuity Calculator */}
        <article className={styles.toolCard}>
          <h3 className={styles.toolTitle}>{text.waitSim.title}</h3>
          <p className={styles.toolSub}>{text.waitSim.subtitle}</p>

          <div className={styles.formStack}>
            <label className={styles.field}>
              <span>{text.waitSim.policyStart}</span>
              <input
                type="date"
                value={policyStart}
                onChange={(e) => setPolicyStart(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.waitSim.admissionDate}</span>
              <input
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              <span>{text.waitSim.requiredMonths}</span>
              <select value={requiredMonths} onChange={(e) => setRequiredMonths(e.target.value)}>
                <option value="12">12</option>
                <option value="24">24</option>
                <option value="36">36</option>
                <option value="48">48</option>
              </select>
            </label>
          </div>

          {waitResult ? (
            <div className={styles.outputBox}>
              <p className={`pill ${waitResult.isComplete ? "pill-good" : "pill-bad"}`}>
                {waitResult.isComplete ? text.waitSim.completeBadge : text.waitSim.incompleteBadge}
              </p>
              <dl className={styles.metricList}>
                <div>
                  <dt>{text.waitSim.completedLabel}</dt>
                  <dd className="tabular">{text.waitSim.monthsUnit(waitResult.completed)}</dd>
                </div>
                <div>
                  <dt>{text.waitSim.waitEndsLabel}</dt>
                  <dd className="tabular">{formatDate(waitResult.waitEnds, language)}</dd>
                </div>
              </dl>
              <p className={styles.waitNote}>
                {waitResult.isComplete
                  ? text.waitSim.completeNote
                  : text.waitSim.incompleteNote(formatDate(waitResult.waitEnds, language))}
              </p>
            </div>
          ) : (
            <p className="hint">{text.waitSim.invalidDates}</p>
          )}

          <details>
            <summary><span>{text.waitSim.graceTitle}</span></summary>
            <div className={styles.formStack} style={{ padding: "0.75rem" }}>
              <label className={styles.field}>
                <span>{text.waitSim.dueDate}</span>
                <input type="date" value={renewalDue} onChange={(e) => setRenewalDue(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span>{text.waitSim.paidDate}</span>
                <input type="date" value={renewalPaid} onChange={(e) => setRenewalPaid(e.target.value)} />
              </label>
              <label className={styles.field}>
                <span>{text.waitSim.graceDays}</span>
                <select value={graceDays} onChange={(e) => setGraceDays(e.target.value)}>
                  <option value="15">15</option>
                  <option value="30">30</option>
                </select>
              </label>
              {graceResult && (
                <p className={`pill ${graceResult.isContinuous ? "pill-good" : "pill-bad"}`}>
                  {graceResult.isContinuous
                    ? text.waitSim.graceOk(formatDate(graceResult.graceEnds, language))
                    : text.waitSim.graceExpired(formatDate(graceResult.graceEnds, language))}
                </p>
              )}
            </div>
          </details>
        </article>

        {/* Tool 3: Google AI Agents & Live Core Logic Status */}
        <article className={styles.toolCard}>
          <h3 className={styles.toolTitle}>{text.corePanel.title}</h3>
          <p className={styles.toolSub}>{text.corePanel.subtitle}</p>

          <dl className={styles.stackList}>
            <div className={styles.stackItem}>
              <dt>{text.corePanel.readAgent}</dt>
              <dd translate="no">
                <span className="pill pill-warn">{MODELS.read}</span>
                <span>Interactions API · store: false</span>
              </dd>
            </div>
            <div className={styles.stackItem}>
              <dt>{text.corePanel.proofAgent}</dt>
              <dd translate="no">
                <span className="pill pill-good">{MODELS.proof}</span>
                <span>Decisions API · cutoff ≥ {PROOF_THRESHOLD.toFixed(2)}</span>
              </dd>
            </div>
            <div className={styles.stackItem}>
              <dt>{text.corePanel.rulesEngine}</dt>
              <dd>{text.corePanel.rulesDesc}</dd>
            </div>
            <div className={styles.stackItem}>
              <dt>{text.corePanel.privacyGuard}</dt>
              <dd>{text.corePanel.privacyDesc}</dd>
            </div>
          </dl>

          <div className={styles.healthRow}>
            <button
              type="button"
              className="small"
              disabled={health.status === "checking"}
              onClick={pingHealth}
            >
              {health.status === "checking" ? text.corePanel.checking : text.corePanel.checkHealth}
            </button>
            <p role="status" className={styles.healthMsg}>
              {health.status === "ok" && text.corePanel.healthOk(health.ms)}
              {health.status === "fail" && text.corePanel.healthFail}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
