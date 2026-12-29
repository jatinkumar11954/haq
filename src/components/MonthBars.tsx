import type { Decision } from "@/lib/facts";
import type { HomeText } from "@/lib/i18n";
import styles from "./MonthBars.module.css";

type Props = { needed: number; completed: number; text: HomeText; onDark?: boolean };

/** Only a waiting-period answer with both numbers can be drawn as bars. */
export const hasMonths = ({ basis, requiredMonths, completedMonths }: Decision) =>
  (basis === "WAIT_COMPLETED" || basis === "WAIT_NOT_COMPLETED") && requiredMonths !== null && completedMonths !== null;

/** The whole waiting-period question in one look: how long the policy asks for, and how long has passed. */
export function MonthBars({ needed, completed, text, onDark = false }: Props) {
  const longest = Math.max(needed, completed, 1);
  const bars = [
    { label: text.exampleNeeded, months: needed, style: styles.needed },
    { label: text.exampleCompleted, months: completed, style: completed >= needed ? styles.enough : styles.short },
  ];
  return (
    <dl className={`${styles.bars} ${onDark ? styles.onDark : ""}`}>
      {bars.map(({ label, months, style }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <span className={`${styles.bar} ${style}`} style={{ width: `${(months / longest) * 100}%` }}>
              {months} {text.months}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
