import { MODELS, PROOF_THRESHOLD } from "@/config/models";
import { AWARENESS_TEXT, type AwarenessCard } from "@/lib/awareness-text";
import type { Language } from "@/lib/i18n";
import styles from "./FamilyAwareness.module.css";

const CARD_ICONS: Record<AwarenessCard["id"], string> = {
  waiting: "M8 2v4M16 2v4M3 10h18M5 6h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
  roomRent: "M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5M9 20v-6h6v6",
  preExisting: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h4",
  privacy: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
};

export function FamilyAwareness({ language }: { language: Language }) {
  const text = AWARENESS_TEXT[language];
  const stages = text.stages(MODELS.read, MODELS.proof, PROOF_THRESHOLD.toFixed(2));

  return (
    <div className={styles.wrap}>
      <section className={styles.section} aria-labelledby="patient-rights-heading">
        <div className={styles.sectionHead}>
          <h2 id="patient-rights-heading">{text.rightsHeading}</h2>
          <p className={styles.sectionIntro}>{text.rightsIntro}</p>
        </div>

        <div className={styles.awarenessLayout}>
          <figure className={styles.artCard}>
            <img
              src="/images/family-awareness.png"
              alt={text.rightsHeading}
              width={768}
              height={1024}
              loading="lazy"
              className={styles.artImage}
            />
            <figcaption className={styles.artCaption}>{text.rightsIntro}</figcaption>
          </figure>

          <div className={styles.cardGrid}>
            {text.cards.map((card) => (
              <article key={card.id} className={styles.awarenessCard}>
                <div className={styles.iconWrap} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d={CARD_ICONS[card.id]} />
                  </svg>
                </div>
                <h3>{card.title}</h3>
                <p className={styles.cardBody}>{card.body}</p>
                <p className={styles.cardTip}>{card.tip}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.whySection} aria-labelledby="why-haq-heading">
        <div className={styles.sectionHead}>
          <h2 id="why-haq-heading">{text.whyHeading}</h2>
          <p className={styles.sectionIntro}>{text.whyIntro}</p>
        </div>

        <div className={styles.whyGrid}>
          {text.whyItems.map((item) => (
            <article key={item.id} className={styles.whyCard}>
              <h3>{item.title}</h3>
              <p className={styles.whyRisk}>
                <span className={styles.whyBadgeRisk}>{text.chatLabel}</span>
                <span>{item.chatRisk}</span>
              </p>
              <p className={styles.whyHaq}>
                <span className={styles.whyBadgeHaq}>{text.haqLabel}</span>
                <span>{item.haqWay}</span>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.pipelineSection} aria-labelledby="gemini-pipeline-heading">
        <div className={styles.sectionHead}>
          <h2 id="gemini-pipeline-heading">{text.pipelineHeading}</h2>
          <p className={styles.sectionIntro}>{text.pipelineIntro}</p>
        </div>

        <ol className={styles.stageGrid}>
          {stages.map((stage) => (
            <li key={stage.id} className={styles.stageCard}>
              <p className={styles.stageRole}>{stage.role}</p>
              <p className={styles.stageTool} translate="no">{stage.tool}</p>
              <p className={styles.stageDetail}>{stage.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
