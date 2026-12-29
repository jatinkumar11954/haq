/** Position of printed text, as fractions of the page width and height. */
export type TextItem = { text: string; x: number; y: number; width: number; height: number };
export type Box = Omit<TextItem, "text">;

/**
 * Finds a quote in a PDF page's own text. Returns null unless it matches exactly once
 * (ignoring spaces and capitals), so an uncertain place is never highlighted.
 */
export function findQuote(items: TextItem[], quote: string): Box[] | null {
  const needle = quote.replace(/\s/g, "").toLowerCase();
  let page = "";
  const places: { item: number; index: number }[] = [];
  items.forEach(({ text }, item) => {
    [...text].forEach((char, index) => {
      if (/\s/.test(char)) return;
      const lower = char.toLowerCase();
      page += lower;
      for (let i = 0; i < lower.length; i++) places.push({ item, index });
    });
  });

  const start = page.indexOf(needle);
  if (!needle || start === -1 || page.indexOf(needle, start + 1) !== -1) return null;

  const spans = new Map<number, { from: number; to: number }>();
  for (const { item, index } of places.slice(start, start + needle.length)) {
    const span = spans.get(item);
    if (span) span.to = index + 1;
    else spans.set(item, { from: index, to: index + 1 });
  }
  return [...spans].map(([item, { from, to }]) => {
    const { text, x, y, width, height } = items[item];
    const length = [...text].length;
    return { x: x + (width * from) / length, y, width: (width * (to - from)) / length, height };
  });
}

/** How much of the page's height the close-up shows. */
const CLOSE_UP_HEIGHT = 0.24;
const MARGIN = 0.03;

/** The part of the page around the marked words, enlarged as far as the marks allow. */
export function closeUp(boxes: Box[]) {
  const left = Math.max(0, Math.min(...boxes.map(({ x }) => x)) - MARGIN);
  const right = Math.min(1, Math.max(...boxes.map(({ x, width }) => x + width)) + MARGIN);
  const top = Math.min(...boxes.map(({ y }) => y));
  const bottom = Math.max(...boxes.map(({ y, height }) => y + height));
  const height = Math.max(CLOSE_UP_HEIGHT, bottom - top + 2 * MARGIN);
  const start = Math.min(Math.max(0, (top + bottom) / 2 - height / 2), Math.max(0, 1 - height));
  return { left, top: start, width: right - left, height: Math.min(1, height) };
}
