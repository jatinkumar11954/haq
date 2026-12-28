import { CLAIM_TEXT, formatList } from "./claim-text";
import type { Failure } from "./facts";
import type { Language } from "./i18n";
import { canPapersHelp } from "./rules/reply";

/** What would settle a fact that failed, or null when more papers would not help. */
export function whatWouldHelp({ reason, page, papers }: Failure, language: Language): string | null {
  const text = CLAIM_TEXT[language];
  if (!canPapersHelp(reason)) return null;
  if (reason === "BLACKED_OUT" && page) return text.retakePage(page);
  return text.addPaper(formatList(papers.map((paper) => text.papers[paper]), language));
}
