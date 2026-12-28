import type { z } from "zod";
import { JSON_TIMEOUT_MS, MAX_JSON_BYTES } from "@/config/limits";
import type { Checked, Facts } from "@/lib/facts";
import { decide } from "@/lib/rules/verdict";
import { errorResponse } from "./error-response";
import { SafeError } from "./errors";
import { geminiClient, type AiSession } from "./gemini";
import { guardRequest } from "./request-guard";
import type { RequestKind } from "./rate-limit";
import { requireSeal } from "./seal";
import { withinTime } from "./within-time";

type SealedFacts = { facts: Facts; seal: string };

async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_JSON_BYTES) throw new SafeError("TOO_LARGE");
  const body: unknown = await withinTime(request.json().catch(() => null), JSON_TIMEOUT_MS);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new SafeError("BAD_REQUEST");
  return parsed.data;
}

/**
 * Shared by every question about a finished check. It accepts only facts this server sealed,
 * and works out the verdict again from them. A verdict is never accepted from the browser.
 */
export async function answerAboutClaim<T extends SealedFacts>(
  request: Request,
  kind: RequestKind,
  schema: z.ZodType<T>,
  work: (session: AiSession, checked: Checked, body: T) => Promise<object>,
): Promise<Response> {
  try {
    guardRequest(request, kind);
    const ai = geminiClient();
    const body = await readJson(request, schema);
    requireSeal(body.facts, body.seal);
    const checked = { facts: body.facts, decision: decide(body.facts) };
    const result = await work({ ai, signal: request.signal }, checked, body);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
