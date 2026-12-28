import type { HomeText } from "@/lib/i18n";
import styles from "./ClaimExample.module.css";

/** The made-up case from the pitch deck: 10 March 2023 to 4 October 2026, against a 24-month wait. */
const NEEDED_MONTHS = 24;
const COMPLETED_MONTHS = 42;

export function ClaimExample({ text }: { text: HomeText }) {
  const bars = [
    { label: text.exampleNeeded, months: NEEDED_MONTHS, style: styles.needed },
    { label: text.exampleCompleted, months: COMPLETED_MONTHS, style: styles.completed },
  ];

  return (
    <figure className={styles.example}>
      <div className={styles.letter} lang="en">
        <p className={styles.subject}>Cashless claim decision</p>
        <p>Your request is inadmissible under Clause 4.2(b): waiting period not completed.</p>
        <p className={styles.stamp}>Rejected</p>
      </div>
      <dl className={styles.proof}>
        {bars.map(({ label, months, style }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span className={`${styles.bar} ${style}`} style={{ width: `${(months / COMPLETED_MONTHS) * 100}%` }}>
                {months} {text.months}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption>{text.exampleNote}</figcaption>
    </figure>
  );
}
