import { CLAIM_TEXT } from "@/lib/claim-text";
import type { Language } from "@/lib/i18n";
import styles from "./SampleLabel.module.css";

/** Stays in view on every sample screen, so a saved result is never mistaken for live AI. */
export function SampleLabel({ language }: { language: Language }) {
  return (
    <aside className={styles.label} lang={language}>
      {CLAIM_TEXT[language].sample.label}
    </aside>
  );
}
