import type { ErrorCode } from "@/lib/facts";
import { SafeError } from "./errors";

const STATUS: Partial<Record<ErrorCode, number>> = {
  FORBIDDEN: 403,
  TIMEOUT: 408,
  TOO_LARGE: 413,
  RATE_LIMITED: 429,
  AI_UNAVAILABLE: 502,
  BUSY: 503,
  NOT_CONFIGURED: 503,
};

/** Unknown errors become a general code, so no internal detail reaches the browser. */
export const codeOf = (error: unknown): ErrorCode => (error instanceof SafeError ? error.code : "AI_UNAVAILABLE");

export function errorResponse(error: unknown): Response {
  const code = codeOf(error);
  return Response.json({ type: "error", code }, { status: STATUS[code] ?? 400, headers: { "Cache-Control": "no-store" } });
}
