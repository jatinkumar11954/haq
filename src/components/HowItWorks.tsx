import type { Language } from "@/lib/i18n";
import { SCREEN_TEXT } from "@/lib/screen-text";
import styles from "./HowItWorks.module.css";
import { Icon, type IconName } from "./Icon";

const ICONS: IconName[] = ["paper", "hide", "proof"];

/** The three steps a family takes, in order. */
export function HowItWorks({ language }: { language: Language }) {
  const text = SCREEN_TEXT[language];
  return (
    <section className={styles.how} aria-labelledby="how-heading">
      <h2 id="how-heading">{text.howTitle}</h2>
      <ol className={styles.steps}>
        {text.how.map(({ title, body }, index) => (
          <li key={title}>
            <span className={styles.mark}><Icon name={ICONS[index]} /></span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
