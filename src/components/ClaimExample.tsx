import type { HomeText } from "@/lib/i18n";
import styles from "./ClaimExample.module.css";
import { MonthBars } from "./MonthBars";

/** The made-up case from the pitch deck: 10 March 2023 to 4 October 2026, against a 24-month wait. */
const NEEDED_MONTHS = 24;
const COMPLETED_MONTHS = 42;

export function ClaimExample({ text }: { text: HomeText }) {
  return (
    <figure className={styles.example}>
      <div className={styles.letter} lang="en">
        <p className={styles.subject}>Cashless claim decision</p>
        <p>Your request is inadmissible under Clause 4.2(b): waiting period not completed.</p>
        <p className={styles.stamp}>Rejected</p>
      </div>
      <MonthBars needed={NEEDED_MONTHS} completed={COMPLETED_MONTHS} text={text} onDark />
      <figcaption>{text.exampleNote}</figcaption>
    </figure>
  );
}
