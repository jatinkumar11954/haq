"use client";

import Link from "next/link";
import { HOME_TEXT, LANGUAGES, type Language } from "@/lib/i18n";
import { ClaimExample } from "./ClaimExample";
import { FamilyAwareness } from "./FamilyAwareness";
import styles from "./Home.module.css";
import { HowItWorks } from "./HowItWorks";

type Props = { language: Language; onLanguage: (language: Language) => void; onStart: () => void; onTrySample: () => void };

export function Home({ language, onLanguage, onStart, onTrySample }: Props) {
  const text = HOME_TEXT[language];

  return (
    <>
      <a href="#main-content" className="skip-link">{text.skipToContent}</a>
      <main id="main-content" lang={language} className={styles.home}>
        <div className={styles.lead}>
          <header className={styles.top}>
            <div className={styles.brandRow}>
              <p className="brand" translate="no">Haq</p>
              <Link href="/hospital" className={styles.deskLink}>
                {text.hospitalDesk}
              </Link>
            </div>
            <fieldset className={styles.languages}>
              <legend className="visually-hidden">{text.chooseLanguage}</legend>
              {LANGUAGES.map(({ code, name }) => (
                <label key={code} lang={code}>
                  <input
                    type="radio"
                    name="language"
                    value={code}
                    checked={language === code}
                    onChange={() => onLanguage(code)}
                  />
                  {name}
                </label>
              ))}
            </fieldset>
          </header>

          <h1 tabIndex={-1}>{text.title}</h1>
          <p className={styles.intro}>{text.intro}</p>
          <div className="actions">
            <button type="button" className="primary" onClick={onStart}>{text.checkClaim}</button>
            <button type="button" onClick={onTrySample}>{text.trySample}</button>
          </div>
        </div>

        <div className={styles.example}>
          <ClaimExample text={text} />
        </div>

        <section className={styles.trust} aria-label="Haq guarantees">
          <ul className={styles.trustList}>
            <li>{text.trustPrivacy}</li>
            <li>{text.trustProof}</li>
            <li>{text.trustRules}</li>
          </ul>
          <p className={`disclaimer ${styles.disclaimer}`}>{text.disclaimer}</p>
        </section>

        <HowItWorks language={language} />

        <FamilyAwareness language={language} />
      </main>
    </>
  );
}
