import type { ClaimText } from "@/lib/claim-text";
import { costRows } from "@/lib/cost-rows";
import type { Cost } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import styles from "./CostTable.module.css";

type Props = { cost: Cost; text: ClaimText["cost"]; language: Language };

/** Shows how the family's share was worked out. */
export function CostTable({ cost, text, language }: Props) {
  return (
    <section className="card">
      <h2>{text.title}</h2>
      <div className={styles.wrap} tabIndex={0} role="region" aria-label={text.title}>
        <table className={styles.table}>
          <caption className="visually-hidden">{text.title}</caption>
          <tbody>
            {costRows(cost, text, language).map(({ label, amount, isFamilyShare }) => (
              <tr key={label} className={isFamilyShare ? styles.family : undefined}>
                <th scope="row">{label}</th>
                <td className="tabular">{amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">{text.note}</p>
    </section>
  );
}
