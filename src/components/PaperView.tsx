"use client";

import { useState } from "react";
import { closeUp, type Box } from "@/lib/client/highlight";
import { SCREEN_TEXT } from "@/lib/screen-text";
import type { Language } from "@/lib/i18n";

type Props = { url: string; alt: string; boxes: Box[] | null; language: Language };

const percent = (fraction: number) => `${fraction * 100}%`;
/** Height divided by width of an A4 sheet, used until the picture has loaded. */
const A4 = Math.SQRT2;
/** The page itself. When the marked words are found, it opens zoomed in on them. */
export function PaperView({ url, alt, boxes, language }: Props) {
  const text = SCREEN_TEXT[language];
  const [whole, setWhole] = useState(false);
  const [ratio, setRatio] = useState(A4);
  const view = boxes && boxes.length > 0 && !whole ? closeUp(boxes) : null;

  return (
    <>
      <div className="paper" style={view ? { aspectRatio: `${view.width} / ${view.height * ratio}` } : undefined} data-zoomed={view ? "true" : undefined}>
        <div
          className="paper-sheet"
          style={view ? { width: percent(1 / view.width), transform: `translate(${percent(-view.left)}, ${percent(-view.top)})` } : undefined}
        >
          <img src={url} alt={alt} onLoad={({ currentTarget }) => setRatio(currentTarget.naturalHeight / currentTarget.naturalWidth || A4)} />
          {boxes?.map((box, index) => (
            <mark key={index} style={{ left: percent(box.x), top: percent(box.y), width: percent(box.width), height: percent(box.height) }} />
          ))}
        </div>
      </div>
      {boxes && boxes.length > 0 && (
        <button type="button" className="small paper-toggle" aria-pressed={whole} onClick={() => setWhole(!whole)}>
          {whole ? text.markedPart : text.wholePage}
        </button>
      )}
    </>
  );
}
