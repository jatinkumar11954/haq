import { CHECK_GIVE_UP_MS } from "@/config/limits";
import type { Analysis, AnalyzeEvent, ErrorCode } from "@/lib/facts";
import { runWithin, TimeLimitError } from "@/lib/run-within";
import type { ClaimPage } from "./pages";

export type CheckStep = "uploading" | "reading" | "checking";
export type CheckResult = { analysis: Analysis } | { error: ErrorCode };

function toForm(pages: ClaimPage[]): FormData {
  const form = new FormData();
  form.append("consent", "yes");
  pages.forEach((page, index) => {
    form.append("page", page.image, "page.jpg");
    if (page.blackedOut) form.append("blackedOut", String(index + 1));
  });
  return form;
}

/** Reads the server's messages, one per line, until the result or an error arrives. */
async function readResult(response: Response, onStep: (step: CheckStep) => void): Promise<CheckResult> {
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return { error: "AI_UNAVAILABLE" };
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    if (!response.ok && buffer) lines.push(buffer);
    for (const line of lines) {
      const event = JSON.parse(line) as AnalyzeEvent;
      if (event.type === "result") return { analysis: event.analysis };
      if (event.type === "error") return { error: event.code };
      onStep(event.step);
    }
  }
}

/** What went wrong, in terms the family can act on. */
export function browserError(error: unknown): ErrorCode {
  if (error instanceof TimeLimitError) return "TIMEOUT";
  return navigator.onLine ? "AI_UNAVAILABLE" : "OFFLINE";
}

export async function checkClaim(pages: ClaimPage[], onStep: (step: CheckStep) => void, cancel: AbortSignal): Promise<CheckResult> {
  if (!navigator.onLine) return { error: "OFFLINE" };
  onStep("uploading");
  try {
    return await runWithin(CHECK_GIVE_UP_MS, cancel, async (signal) =>
      readResult(await fetch("/api/analyze", { method: "POST", body: toForm(pages), signal }), onStep),
    );
  } catch (error) {
    return { error: browserError(error) };
  }
}
