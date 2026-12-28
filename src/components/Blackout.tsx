"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { ClaimText } from "@/lib/claim-text";
import { canvasToJpeg, type ClaimPage } from "@/lib/client/pages";
import type { Language } from "@/lib/i18n";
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const picture = useRef<ImageBitmap>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [boxes, setBoxes] = useState<Rect[]>([]);
  const [drawing, setDrawing] = useState<Rect | null>(null);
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
  }, [ready, boxes, drawing]);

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

  return (
    <main lang={language}>
      <ScreenTop deleteLabel={text.deleteNow} onDelete={onDelete} />
      <h1 ref={heading} tabIndex={-1}>{text.hideTitle}</h1>
      <p>{text.hideHelp}</p>
      <canvas
        ref={canvas}
        className="blackout"
        aria-label={text.hideTitle}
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
        <button className="small" disabled={boxes.length === 0} onClick={() => setBoxes(boxes.slice(0, -1))}>{text.undo}</button>
        <button className="small" onClick={onCancel}>{text.cancel}</button>
        <button
          className="small primary"
          disabled={boxes.length === 0 || drawing !== null}
          onClick={async () => onSave(await canvasToJpeg(canvas.current!))}
        >
          {text.save}
        </button>
      </div>
    </main>
  );
}
