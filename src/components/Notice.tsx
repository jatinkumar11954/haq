import type { ReactNode } from "react";
import type { Tone } from "@/config/theme";
import styles from "./Notice.module.css";

/** Each tone has its own shape, so meaning never depends on colour alone. */
const ICON_PATHS: Record<Tone, string> = {
  good: "M5 12.5l4.5 4.5L19 7.5",
  bad: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  warn: "M12 5v9M12 18.5v.5",
  info: "M7 4h7l4 4v12H7zM10 12h5M10 16h5",
};

type NoticeProps = { tone: Tone; title: string; children?: ReactNode };

export function Notice({ tone, title, children }: NoticeProps) {
  return (
    <section className={`${styles.notice} ${styles[tone]}`}>
      <h2 className={styles.title}>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICON_PATHS[tone]} />
        </svg>
        {title}
      </h2>
      {children}
    </section>
  );
}
