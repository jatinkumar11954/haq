import { MAX_PAGE_BYTES, MAX_PICKED_BYTES } from "@/config/limits";
import type { TextItem } from "./highlight";
import { personalDetailBoxes } from "./pii-detect";

/** One page held only in this tab's memory. */
export type ClaimPage = {
  id: string;
  image: Blob;
  url: string;
  blackedOut: boolean;
  /** Printed text positions, only for PDFs with real text. Never uploaded. */
  textItems: TextItem[] | null;
};

const LONGEST_SIDE = 2000;

export class PageError extends Error {
  constructor(readonly code: "BAD_FILE" | "TOO_LARGE" | "TOO_MANY_PAGES") {
    super(code);
  }
}

export async function canvasToJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const quality of [0.88, 0.7, 0.5]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PAGE_BYTES) return blob;
  }
  throw new PageError("TOO_LARGE");
}

export function newPage(image: Blob, textItems: TextItem[] | null, blackedOut = false): ClaimPage {
  return { id: crypto.randomUUID(), image, url: URL.createObjectURL(image), blackedOut, textItems };
}

function canvasOf(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const context = canvas.getContext("2d");
  if (!context) throw new PageError("BAD_FILE");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

/** Redrawing the photo also drops hidden details such as the place it was taken. */
async function photoToPage(file: File): Promise<ClaimPage> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new PageError("BAD_FILE");
  });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(bitmap.width, bitmap.height));
  const { canvas, context } = canvasOf(bitmap.width * scale, bitmap.height * scale);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return newPage(await canvasToJpeg(canvas), null);
}

/** Decoders for scanned PDFs, served by Haq itself. Without them, some scans turn into blank white pages with no error. */
const SCAN_DECODERS: Record<string, URL> = {
  "jbig2.wasm": new URL("pdfjs-dist/wasm/jbig2.wasm", import.meta.url),
  "openjpeg.wasm": new URL("pdfjs-dist/wasm/openjpeg.wasm", import.meta.url),
  "qcms_bg.wasm": new URL("pdfjs-dist/wasm/qcms_bg.wasm", import.meta.url),
};

class ScanDecoders {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    const response = SCAN_DECODERS[filename] && (await fetch(SCAN_DECODERS[filename]));
    if (!response?.ok) throw new Error("No decoder");
    return new Uint8Array(await response.arrayBuffer());
  }
}

async function pdfToPages(file: File, room: number): Promise<ClaimPage[]> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), BinaryDataFactory: ScanDecoders, useWorkerFetch: false });
  const pdf = await task.promise.catch(() => {
    throw new PageError("BAD_FILE");
  });
  const pages: ClaimPage[] = [];
  try {
    if (pdf.numPages > room) throw new PageError("TOO_MANY_PAGES");
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const size = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: LONGEST_SIDE / Math.max(size.width, size.height) });
      const { canvas, context } = canvasOf(viewport.width, viewport.height);
      // "print" draws without waiting for screen updates, which stop when the user switches apps.
      await page.render({ canvas, canvasContext: context, viewport, intent: "print" }).promise;

      const items: TextItem[] = [];
      for (const item of (await page.getTextContent()).items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const [, , c, d, x, y] = pdfjs.Util.transform(viewport.transform, item.transform);
        const height = Math.hypot(c, d);
        items.push({
          text: item.str,
          x: x / viewport.width,
          y: (y - height) / viewport.height,
          width: (item.width * viewport.scale) / viewport.width,
          height: (height * 1.25) / viewport.height,
        });
      }
      pages.push(newPage(await canvasToJpeg(canvas), items.length > 0 ? items : null));
    }
    return pages;
  } catch (error) {
    releasePages(pages);
    throw error;
  } finally {
    await task.destroy();
  }
}

/** Turns one picked file into page images on this device. */
export async function fileToPages(file: File, room: number): Promise<ClaimPage[]> {
  if (room < 1) throw new PageError("TOO_MANY_PAGES");
  if (file.size > MAX_PICKED_BYTES) throw new PageError("TOO_LARGE");
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const starts = (...bytes: number[]) => bytes.every((byte, i) => head[i] === byte);
  if (starts(0x25, 0x50, 0x44, 0x46)) return pdfToPages(file, room);
  if (starts(0xff, 0xd8, 0xff) || starts(0x89, 0x50, 0x4e, 0x47)) return [await photoToPage(file)];
  throw new PageError("BAD_FILE");
}

export function releasePages(pages: ClaimPage[]) {
  for (const page of pages) URL.revokeObjectURL(page.url);
}

/**
 * Paints over the personal details Haq can recognise, in the picture's own pixels, on this device.
 * Returns null when there is nothing to cover. It can miss details, so the family still looks at each page.
 */
export async function coverPersonalDetails(page: ClaimPage): Promise<{ page: ClaimPage; covered: number } | null> {
  if (!page.textItems) return null;
  const bitmap = await createImageBitmap(page.image);
  const { canvas, context } = canvasOf(bitmap.width, bitmap.height);
  const boxes = personalDetailBoxes(page.textItems, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  if (boxes.length === 0) return null;
  context.fillStyle = "#000";
  for (const box of boxes) context.fillRect(box.x, box.y, box.width, box.height);
  return { page: newPage(await canvasToJpeg(canvas), page.textItems, true), covered: boxes.length };
}
