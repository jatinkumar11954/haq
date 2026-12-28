import { MAX_PAGES, MAX_PAGE_BYTES, MAX_TOTAL_BYTES, UPLOAD_TIMEOUT_MS } from "@/config/limits";
import { SafeError } from "./errors";
import type { PageImage } from "./gemini";
import { withinTime } from "./within-time";

export type Upload = { pages: PageImage[]; blackedOutPages: number[] };

/** Reads page images into memory for this request only. The browser always sends JPEG pages. */
export async function readUpload(request: Request): Promise<Upload> {
  const declared = Number(request.headers.get("content-length"));
  if (!declared || declared > MAX_TOTAL_BYTES + 64 * 1024) throw new SafeError("TOO_LARGE");

  const badForm = () => {
    throw new SafeError("BAD_FILE");
  };
  const form = await withinTime(request.formData().catch(badForm), UPLOAD_TIMEOUT_MS);
  if (form.get("consent") !== "yes") throw new SafeError("NO_CONSENT");

  const files = form.getAll("page");
  if (files.length === 0) throw new SafeError("BAD_FILE");
  if (files.length > MAX_PAGES) throw new SafeError("TOO_MANY_PAGES");

  let total = 0;
  const pages: PageImage[] = [];
  for (const file of files) {
    if (typeof file === "string") throw new SafeError("BAD_FILE");
    total += file.size;
    if (file.size > MAX_PAGE_BYTES || total > MAX_TOTAL_BYTES) throw new SafeError("TOO_LARGE");
    const bytes = Buffer.from(await file.arrayBuffer());
    // Trust the first bytes of the file, not its name or declared type.
    if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new SafeError("BAD_FILE");
    pages.push({ page: pages.length + 1, base64: bytes.toString("base64") });
  }

  const blackedOutPages = form.getAll("blackedOut").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= pages.length);
  return { pages, blackedOutPages };
}
