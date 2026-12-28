import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { GoogleGenAI } from "@google/genai";
import { globSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CancelledError, runWithin, TimeLimitError } from "@/lib/run-within";
import { callWithLimit } from "@/lib/server/gemini";

const never = () => new Promise<never>(() => {});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("runWithin", () => {
  it("returns finished work, and passes on its errors", async () => {
    const { signal } = new AbortController();
    expect(await runWithin(1000, signal, async () => "done")).toBe("done");
    await expect(runWithin(1000, signal, async () => Promise.reject(new Error("broken")))).rejects.toThrow("broken");
  });

  it("ends the wait on time even if the work ignores the signal", async () => {
    await expect(runWithin(20, new AbortController().signal, never)).rejects.toBeInstanceOf(TimeLimitError);
  });

  it("stops at once when cancelled, and never starts work that is already cancelled", async () => {
    const controller = new AbortController();
    let seen: AbortSignal | undefined;
    const running = runWithin(10_000, controller.signal, (signal) => {
      seen = signal;
      return never();
    });
    controller.abort();
    await expect(running).rejects.toBeInstanceOf(CancelledError);
    expect(seen?.aborted).toBe(true);
    const work = vi.fn(never);
    await expect(runWithin(10_000, controller.signal, work)).rejects.toBeInstanceOf(CancelledError);
    expect(work).not.toHaveBeenCalled();
  });
});

it("keeps the AI time limit while memory is being cleaned up", async () => {
  setFlagsFromString("--expose-gc");
  const collectGarbage = runInNewContext("gc") as () => void;
  const slow = createServer((request, response) => {
    request.resume();
    setTimeout(() => response.end("{}"), 3000);
  });
  await new Promise<void>((resolve) => slow.listen(0, "127.0.0.1", resolve));
  vi.stubEnv("GOOGLE_GEMINI_BASE_URL", `http://127.0.0.1:${(slow.address() as AddressInfo).port}`);
  const ai = new GoogleGenAI({ apiKey: "test-only", apiVersion: "v1beta" });
  const cleaner = setInterval(collectGarbage, 20);
  const started = performance.now();
  const calls = Array.from({ length: 5 }, () =>
    callWithLimit(new AbortController().signal, 150, (options) => ai.interactions.create({ model: "any", input: "x", store: false }, options)),
  );
  const codes = (await Promise.allSettled(calls)).map((result) => result.status === "rejected" && result.reason.code);
  clearInterval(cleaner);
  slow.closeAllConnections();
  slow.close();
  expect(codes).toEqual(Array(5).fill("TIMEOUT"));
  expect(performance.now() - started).toBeLessThan(2000);
});

it("does not use the built-in signals that can lose their time limit", () => {
  const files = globSync("src/**/*.{ts,tsx}").filter((path) => /AbortSignal\.(any|timeout)\(/.test(readFileSync(path, "utf8")));
  expect(files).toEqual([]);
});
