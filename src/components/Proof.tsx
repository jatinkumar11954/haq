import type { ClaimText } from "@/lib/claim-text";
import { findQuote } from "@/lib/client/highlight";
import type { ClaimPage } from "@/lib/client/pages";
import type { Fact } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { PaperView } from "./PaperView";

type Props = { title?: string; clause?: string | null; fact: Fact; pages: ClaimPage[]; text: ClaimText; language: Language };

/** The exact quote with its page. Highlights only when the place on the page is certain. */
export function Proof({ title, clause, fact, pages, text, language }: Props) {
  const pageNumber = fact.page ?? 0;
  const page = pages[pageNumber - 1];
  const boxes = page?.textItems ? findQuote(page.textItems, fact.quote ?? "") : null;
  return (
    <section className="card">
      <div className="card-header">
        {title && <h2>{title}</h2>}
        <span className="pill tabular">{text.page(pageNumber)}</span>
      </div>
      {clause && (
        <p style={{ marginTop: 0 }}>
          <strong>{text.clause} {clause}</strong>
        </p>
      )}
      <blockquote lang="en">{fact.quote}</blockquote>
      {page && (
        <figure>
          <PaperView url={page.url} alt={`${text.page(pageNumber)}: ${fact.quote}`} boxes={boxes} language={language} />
          {!boxes && <figcaption>{text.noHighlight}</figcaption>}
        </figure>
      )}
    </section>
  );
}
