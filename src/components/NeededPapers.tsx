import type { ClaimText } from "@/lib/claim-text";
import type { Failure } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { whatWouldHelp } from "@/lib/needed";

type Props = { failures: Failure[]; text: ClaimText; language: Language };

/** Lists every fact that failed, why it failed and what would settle it. */
export function NeededPapers({ failures, text, language }: Props) {
  return (
    <section className="card">
      <h2>{text.needTitle}</h2>
      <ul>
        {failures.map((failure) => (
          <li key={failure.fact}>
            <strong>{text.factNames[failure.fact]}.</strong> {text.reasons[failure.reason]} {whatWouldHelp(failure, language)}
          </li>
        ))}
      </ul>
    </section>
  );
}
