import { notFound } from "next/navigation";
import { ClaimExample } from "@/components/ClaimExample";
import { THEME, VERDICT_TONES } from "@/config/theme";
import type { Verdict } from "@/lib/facts";
import { HOME_TEXT } from "@/lib/i18n";
import "@/app/claim.css";
import styles from "./design.module.css";

const VERDICT_EXAMPLES: Record<Verdict, { title: string; detail: string }> = {
  LOOKS_WRONG: { title: "The rejection looks wrong", detail: "Your waiting period is over. You can send a reply." },
  LOOKS_VALID: { title: "The rejection looks right", detail: "Your waiting period had not ended on the admission date." },
  COST_WARNING: { title: "You may have to pay a share", detail: "The room costs more per day than your policy allows." },
  NEED_MORE_PAPERS: { title: "We need more papers", detail: "Please add the hospital admission note." },
};

/** Shows the live theme while developing. It does not exist in production. */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className={styles.page}>
      <p className="brand">Haq</p>
      <h1>Design preview</h1>

      <h2>Colours</h2>
      <ul className={styles.swatches}>
        {Object.entries(THEME.color).map(([name, value]) => (
          <li key={name}>
            <span className={styles.swatch} style={{ background: value }} />
            <span>{name}</span>
            <code>{value}</code>
          </li>
        ))}
      </ul>

      <h2>Text</h2>
      <p>Body text in English. आपका वेटिंग पीरियड पूरा हो चुका है। మీ వెయిటింగ్ పీరియడ్ పూర్తయింది.</p>
      <p className="disclaimer">Small text for notes and sources.</p>

      <h2>Buttons</h2>
      <div className="actions">
        <button className="primary">Primary</button>
        <button>Secondary</button>
      </div>

      <h2>Verdicts</h2>
      <div className={styles.verdicts}>
        {(Object.keys(VERDICT_EXAMPLES) as Verdict[]).map((verdict) => (
          <section
            key={verdict}
            className="verdict"
            style={{ color: `var(--color-${VERDICT_TONES[verdict]})`, background: `var(--color-${VERDICT_TONES[verdict]}-soft)` }}
          >
            <h1>{VERDICT_EXAMPLES[verdict].title}</h1>
            <p>{VERDICT_EXAMPLES[verdict].detail}</p>
          </section>
        ))}
      </div>

      <h2>Letter and proof</h2>
      <ClaimExample text={HOME_TEXT.en} />

      <h2>Quote from a paper</h2>
      <section className="card">
        <blockquote>Clause 4.2(b): a waiting period of 24 months applies.</blockquote>
        <p>Page 2</p>
      </section>
    </main>
  );
}
