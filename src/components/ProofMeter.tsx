import { formatList, type ClaimText } from "@/lib/claim-text";
import type { Checked } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { summarizeProof } from "@/lib/proof-meter";
import styles from "./ProofMeter.module.css";

type Props = {
  checked: Checked;
  text: ClaimText;
  language: Language;
  /** True for saved samples, so the meter never presents a sample as live AI. */
  isSample: boolean;
};

/** Honest evidence counter: counts only facts relevant to this check and names any that failed. */
export function ProofMeter({ checked, text, language, isSample }: Props) {
  const summary = summarizeProof(checked);
  const ratio = summary.checked > 0 ? Math.round((summary.proven / summary.checked) * 100) : 0;
  const allProven = summary.failed.length === 0 && summary.checked > 0;
  const failedNames = formatList(
    summary.failed.map((failure) => text.factNames[failure.fact]),
    language,
  );

  return (
    <section className={styles.meter} aria-label={text.proofMeter.title}>
      <div className={styles.header}>
        <p className={styles.title}>{text.proofMeter.title}</p>
        <p className={`${styles.count} tabular ${allProven ? styles.good : styles.incomplete}`}>
          {text.proofMeter.summary(summary.checked, summary.proven)}
        </p>
      </div>

      <div className={styles.track} role="presentation">
        <div
          className={`${styles.fill} ${allProven ? styles.fillGood : styles.fillWarn}`}
          style={{ width: `${ratio}%` }}
        />
      </div>

      <p className={styles.detail}>
        {allProven ? text.proofMeter.allProven : text.proofMeter.failedList(failedNames)}
      </p>
      {isSample && <p className={styles.sampleNote}>{text.proofMeter.sampleNote}</p>}
    </section>
  );
}
