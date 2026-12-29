import { datesInText } from "@/lib/rules/dates";
import type { Box, TextItem } from "./highlight";

export type PiiHit = {
  kind: "name" | "id" | "contact";
  box: Box;
};

const NAME_LABELS = /^(?:patient(?:\s+name)?|insured(?:\s+person|\s+name)?|policy\s*holder(?:\s+name)?|proposer(?:\s+name)?|claimant(?:\s+name)?|member\s+name)\s*:?$/i;
const ID_LABELS = /^(?:policy\s*(?:number|no\.?|id)|claim\s*(?:reference|ref\.?|number|no\.?|id)|member\s*(?:id|no\.?|number)|uhid|mrn|ip\s*(?:no\.?|number)|aadhaa?r(?:\s+no\.?)?|pan(?:\s+no\.?)?)\s*:?$/i;
const CONTACT_LABELS = /^(?:phone(?:\s+no\.?)?|mobile(?:\s+no\.?)?|contact(?:\s+no\.?)?|e-?mail(?:\s+id)?|address)\s*:?$/i;

const INLINE_LABEL = /^(patient(?:\s+name)?|insured(?:\s+person|\s+name)?|policy\s*holder|policy\s*(?:number|no\.?)|claim\s*(?:reference|no\.?|id)|member\s*id|uhid|phone|mobile|e-?mail|aadhaa?r|pan|address)\s*:\s*(.+)$/i;

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/;
const AADHAAR_RE = /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b|\b\d{12}\b/;
const PAN_RE = /\b[A-Z]{5}\d{4}[A-Z]\b/;

/** Never redact dates, rupee amounts, or policy clause numbers needed to verify the claim. */
export function isProtectedClaimText(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return true;
  if (/(?:^|\s)(?:rs\.?|inr|₹)\s*\d/i.test(trimmed)) return true;
  if (/\bclause\s+\d/i.test(trimmed) || /^\d+\.\d+(?:\([a-z]\))?\.?$/i.test(trimmed)) return true;
  if (datesInText(trimmed).length > 0) return true;
  return false;
}

function classifyLabel(text: string): PiiHit["kind"] | null {
  const trimmed = text.trim();
  if (NAME_LABELS.test(trimmed)) return "name";
  if (ID_LABELS.test(trimmed)) return "id";
  if (CONTACT_LABELS.test(trimmed)) return "contact";
  return null;
}

function sameRow(a: TextItem, b: TextItem): boolean {
  const tol = Math.max(a.height, b.height, 0.01) * 1.4;
  return Math.abs(a.y - b.y) <= tol && b.x >= a.x;
}

/**
 * Finds personal details (names, phones, emails, policy/claim/Aadhaar/PAN IDs) strictly on-device
 * using local PDF text positions, while refusing to cover dates, clauses, or rupee amounts.
 */
export function detectPiiBoxes(items: TextItem[]): PiiHit[] {
  const hits: PiiHit[] = [];
  const covered = new Set<number>();

  const add = (index: number, kind: PiiHit["kind"], box: Box) => {
    if (covered.has(index)) return;
    covered.add(index);
    hits.push({ kind, box });
  };

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const trimmed = item.text.trim();
    if (!trimmed) continue;

    // 1. Inline "Label: Value" inside a single text run — cover only the value span.
    const inline = INLINE_LABEL.exec(trimmed);
    if (inline) {
      const value = inline[2].trim();
      if (value && !isProtectedClaimText(value)) {
        const labelKind = classifyLabel(inline[1]) ?? "id";
        const colonAt = item.text.indexOf(":");
        const ratio = colonAt >= 0 ? (colonAt + 1) / Math.max(item.text.length, 1) : 0.45;
        add(i, labelKind, {
          x: item.x + item.width * ratio,
          y: item.y,
          width: item.width * (1 - ratio),
          height: item.height,
        });
        continue;
      }
    }

    // 2. Separate "Label" item followed by a value item on the same row.
    const labelKind = classifyLabel(trimmed);
    if (labelKind) {
      for (let j = i + 1; j < items.length && j <= i + 3; j++) {
        const next = items[j];
        if (!next.text.trim()) continue;
        if (!sameRow(item, next)) break;
        if (classifyLabel(next.text)) break;
        if (!isProtectedClaimText(next.text)) {
          add(j, labelKind, { x: next.x, y: next.y, width: next.width, height: next.height });
        }
        break;
      }
      continue;
    }

    // 3. Standalone sensitive patterns anywhere on the page.
    if (isProtectedClaimText(trimmed)) continue;
    if (EMAIL_RE.test(trimmed) || PHONE_RE.test(trimmed)) {
      add(i, "contact", { x: item.x, y: item.y, width: item.width, height: item.height });
    } else if (AADHAAR_RE.test(trimmed) || PAN_RE.test(trimmed)) {
      add(i, "id", { x: item.x, y: item.y, width: item.width, height: item.height });
    }
  }

  return hits;
}

export type PixelBox = { x: number; y: number; width: number; height: number };

/** The boxes to paint over personal details, in picture pixels, with a small margin around each. */
export function personalDetailBoxes(items: TextItem[], width: number, height: number): PixelBox[] {
  return detectPiiBoxes(items).map(({ box }) => ({
    x: Math.max(0, Math.floor(box.x * width) - 6),
    y: Math.max(0, Math.floor(box.y * height) - 4),
    width: Math.min(width, Math.ceil(box.width * width) + 12),
    height: Math.min(height, Math.ceil(box.height * height) + 8),
  }));
}
