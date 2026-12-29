import { GoogleGenAI } from "@google/genai";
import { BUSY_PAUSE_MS, SECOND_TRY_WITHIN_MS } from "@/config/models";
import type { ErrorCode } from "@/lib/facts";
import { CancelledError, runWithin, TimeLimitError } from "@/lib/run-within";
import { SafeError } from "./errors";

/** A Gemini client plus the signal that says the family has left or deleted the claim. */
export type AiSession = { ai: GoogleGenAI; signal: AbortSignal };

export function geminiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new SafeError("NOT_CONFIGURED");
  return key;
}

export function geminiClient(): GoogleGenAI {
  return new GoogleGenAI({ apiKey: geminiKey(), apiVersion: "v1beta" });
}

/** Trying again helps when Google is busy, but not when the key, billing or model name is wrong. */
function codeForStatus(status: number | undefined): ErrorCode {
  if (status === 429 || status === 503) return "BUSY";
  if (status === 401 || status === 402 || status === 403 || status === 404) return "NOT_CONFIGURED";
  return "AI_UNAVAILABLE";
}

const isBusy = (error: unknown) => codeForStatus((error as { status?: number }).status) === "BUSY";

/** Gemini is sometimes overloaded for a moment. A quick refusal gets one more try, inside the same time limit. */
async function oneMoreTryIfBusy<T>(signal: AbortSignal, call: () => PromiseLike<T>): Promise<T> {
  const started = performance.now();
  try {
    return await call();
  } catch (error) {
    if (!isBusy(error) || signal.aborted || performance.now() - started > SECOND_TRY_WITHIN_MS) throw error;
    await new Promise((resolve) => setTimeout(resolve, BUSY_PAUSE_MS));
    if (signal.aborted) throw error;
    return call();
  }
}

/** Runs one AI call with a hard time limit. Never starts a call for a closed page. */
export async function callWithLimit<T>(
  cancelled: AbortSignal,
  timeoutMs: number,
  call: (options: { signal: AbortSignal; retries: { strategy: "none" } }) => PromiseLike<T>,
): Promise<T> {
  try {
    return await runWithin(timeoutMs, cancelled, (signal) =>
      oneMoreTryIfBusy(signal, () => call({ signal, retries: { strategy: "none" } })),
    );
  } catch (error) {
    // The original error may quote the request, so it is neither logged nor passed on.
    if (error instanceof CancelledError) throw new SafeError("CANCELLED");
    throw new SafeError(error instanceof TimeLimitError ? "TIMEOUT" : codeForStatus((error as { status?: number }).status));
  }
}

export type PageImage = { page: number; base64: string };

/** Page images with their numbers, in the form both Gemini APIs accept. */
export function pageBlocks(pages: PageImage[]) {
  return pages.flatMap(({ page, base64 }) => [
    { type: "text" as const, text: `\nPage ${page}:\n` },
    { type: "image" as const, data: base64, mime_type: "image/jpeg" as const, resolution: "high" as const },
  ]);
}
