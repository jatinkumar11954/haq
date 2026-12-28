import { WRITING_GIVE_UP_MS } from "@/config/limits";
import type { Analysis, ErrorCode } from "@/lib/facts";
import type { Language } from "@/lib/i18n";
import { runWithin } from "@/lib/run-within";
import { browserError } from "./check-claim";

export type Failed = { error: ErrorCode };
export type Letter = { letter: string; writtenBy: "AI" | "TEMPLATE" };

async function post<T>(path: string, body: object, cancel: AbortSignal): Promise<T | Failed> {
  if (!navigator.onLine) return { error: "OFFLINE" };
  try {
    return await runWithin(WRITING_GIVE_UP_MS, cancel, async (signal) => {
      const headers = { "Content-Type": "application/json" };
      const response = await fetch(path, { method: "POST", headers, body: JSON.stringify(body), signal });
      const result = await response.json();
      return response.ok ? result : { error: result.code };
    });
  } catch (error) {
    return { error: browserError(error) };
  }
}

// The verdict stays here. The server works it out again from the sealed facts.
export const requestLetter = ({ facts, seal }: Analysis, cancel: AbortSignal) => post<Letter>("/api/reply", { facts, seal }, cancel);

export const askQuestion = ({ facts, seal }: Analysis, question: string, language: Language, cancel: AbortSignal) =>
  post<{ answer: string | null }>("/api/ask", { facts, seal, question, language }, cancel);
