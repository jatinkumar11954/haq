"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { ClaimText } from "@/lib/claim-text";
import { canvasToJpeg, type ClaimPage } from "@/lib/client/pages";
import { detectPiiBoxes } from "@/lib/client/pii-detect";
import type { Language } from "@/lib/i18n";
import { LIVE_EXTRAS_TEXT } from "@/lib/test-papers-text";
import { ScreenTop } from "./ScreenTop";

type Rect = { x: number; y: number; width: number; height: number };

type Props = {
  text: ClaimText;
  language: Language;
  page: ClaimPage;
  onSave: (image: Blob) => void;
  onCancel: () => void;
  onDelete: () => void;
};

/** Paints solid boxes into the picture's own pixels. The uncovered picture is dropped on save. */
export function Blackout({ text, language, page, onSave, onCancel, onDelete }: Props) {
  const extras = LIVE_EXTRAS_TEXT[language];
  const canvas = useRef<HTMLCanvasElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const picture = useRef<ImageBitmap>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [boxes, setBoxes] = useState<Rect[]>([]);
  const [drawing, setDrawing] = useState<Rect | null>(null);
  const [kbBox, setKbBox] = useState<Rect | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => heading.current?.focus(), []);

  useEffect(() => {
    let open = true;
    void createImageBitmap(page.image).then((bitmap) => {
      if (!open || !canvas.current) return bitmap.close();
      picture.current = bitmap;
      canvas.current.width = bitmap.width;
      canvas.current.height = bitmap.height;
      setReady(true);
    });
    return () => {
      open = false;
      picture.current?.close();
      picture.current = null;
    };
  }, [page]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!ready || !context || !picture.current) return;
    context.drawImage(picture.current, 0, 0);
    context.fillStyle = "#000";
    for (const box of drawing ? [...boxes, drawing] : boxes) context.fillRect(box.x, box.y, box.width, box.height);
    if (kbBox) {
      context.fillRect(kbBox.x, kbBox.y, kbBox.width, kbBox.height);
      context.strokeStyle = "#fff";
      context.lineWidth = 4;
      context.strokeRect(kbBox.x + 2, kbBox.y + 2, Math.max(kbBox.width - 4, 4), Math.max(kbBox.height - 4, 4));
    }
  }, [ready, boxes, drawing, kbBox]);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const area = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - area.left) * event.currentTarget.width) / area.width,
      y: ((event.clientY - area.top) * event.currentTarget.height) / area.height,
    };
  }

  function boxTo(event: PointerEvent<HTMLCanvasElement>): Rect | null {
    if (!start.current) return null;
    const end = point(event);
    const x = Math.floor(Math.min(start.current.x, end.x));
    const y = Math.floor(Math.min(start.current.y, end.y));
    return { x, y, width: Math.ceil(Math.abs(end.x - start.current.x)), height: Math.ceil(Math.abs(end.y - start.current.y)) };
  }

  function finish(event: PointerEvent<HTMLCanvasElement>) {
    const box = boxTo(event);
    start.current = null;
    setDrawing(null);
    if (box && box.width > 4 && box.height > 4) setBoxes((current) => [...current, box]);
  }

  function autoHidePii() {
    if (!page.textItems || !canvas.current) {
      setStatus(extras.autoHideNone);
      return;
    }
    const { width: w, height: h } = canvas.current;
    const hits = detectPiiBoxes(page.textItems);
    if (hits.length === 0) {
      setStatus(extras.autoHideNone);
      return;
    }
    const detected: Rect[] = hits.map(({ box }) => ({
      x: Math.max(0, Math.floor(box.x * w) - 6),
      y: Math.max(0, Math.floor(box.y * h) - 4),
      width: Math.min(w, Math.ceil(box.width * w) + 12),
      height: Math.min(h, Math.ceil(box.height * h) + 8),
    }));
    setBoxes((current) => [...current, ...detected]);
    setStatus(extras.autoHidCount(detected.length));
  }

  function startKeyboardBox() {
    if (!canvas.current) return;
    const { width: w, height: h } = canvas.current;
    setKbBox({
      x: Math.round(w * 0.25),
      y: Math.round(h * 0.2),
      width: Math.round(w * 0.35),
      height: Math.round(h * 0.05),
    });
    setStatus(extras.keyboardHint);
    canvas.current.focus();
  }

  function onCanvasKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!kbBox || !canvas.current) return;
    const { width: w, height: h } = canvas.current;
    const step = Math.max(12, Math.round(w * 0.02));
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setBoxes((current) => [...current, kbBox]);
      setKbBox(null);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setKbBox(null);
      return;
    }
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    setKbBox((cur) => {
      if (!cur) return cur;
      if (event.shiftKey) {
        if (event.key === "ArrowRight") return { ...cur, width: Math.min(w - cur.x, cur.width + step) };
        if (event.key === "ArrowLeft") return { ...cur, width: Math.max(24, cur.width - step) };
        if (event.key === "ArrowDown") return { ...cur, height: Math.min(h - cur.y, cur.height + step) };
        return { ...cur, height: Math.max(20, cur.height - step) };
      }
      if (event.key === "ArrowRight") return { ...cur, x: Math.min(w - cur.width, cur.x + step) };
      if (event.key === "ArrowLeft") return { ...cur, x: Math.max(0, cur.x - step) };
      if (event.key === "ArrowDown") return { ...cur, y: Math.min(h - cur.height, cur.y + step) };
      return { ...cur, y: Math.max(0, cur.y - step) };
    });
  }

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} />
      <h1 ref={heading} tabIndex={-1}>{text.hideTitle}</h1>
      <p>{text.hideHelp}</p>

      <div className="page-actions" style={{ marginBottom: "0.75rem" }}>
        {page.textItems && (
          <button type="button" className="small primary" disabled={!ready} onClick={autoHidePii}>
            {extras.autoHidePii}
          </button>
        )}
        <button type="button" className="small" disabled={!ready} onClick={startKeyboardBox}>
          {extras.keyboardAddBox}
        </button>
      </div>
      {status && <p role="status" className="notice">{status}</p>}

      <canvas
        ref={canvas}
        tabIndex={0}
        className="blackout"
        aria-label={text.hideTitle}
        onKeyDown={onCanvasKeyDown}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = point(event);
        }}
        onPointerMove={(event) => setDrawing(boxTo(event))}
        onPointerUp={finish}
        onPointerCancel={() => {
          start.current = null;
          setDrawing(null);
        }}
      />
      <div className="page-actions">
        <button
          type="button"
          className="small"
          disabled={boxes.length === 0 && kbBox === null}
          onClick={() => {
            if (kbBox) setKbBox(null);
            else setBoxes(boxes.slice(0, -1));
          }}
        >
          {text.undo}
        </button>
        <button type="button" className="small" onClick={onCancel}>{text.cancel}</button>
        <button
          type="button"
          className="small primary"
          disabled={boxes.length === 0 || drawing !== null || kbBox !== null}
          onClick={async () => onSave(await canvasToJpeg(canvas.current!))}
        >
          {text.save}
        </button>
      </div>
    </main>
  );
}
