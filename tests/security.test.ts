import { globSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { CHECKS_AT_ONCE, CHECKS_AT_ONCE_PER_VISITOR, DAY_MS, PAID_LIMITS, VISITOR_LIMITS, WINDOW_MS } from "@/config/limits";
import { reserveCheck } from "@/lib/server/busy";
import { contentPolicy } from "@/lib/server/content-policy";
import { guardRequest } from "@/lib/server/request-guard";

const request = (headers: Record<string, string>) => new Request("http://haq.test/api/analyze", { method: "POST", headers });

describe("request guard", () => {
  it.each(["cross-site", "same-site", "none"])("refuses a request marked %s", (site) => {
    expect(() => guardRequest(request({ "sec-fetch-site": site }), "check")).toThrow("FORBIDDEN");
  });

  it("allows Haq's own page", () => {
    expect(() => guardRequest(request({ "sec-fetch-site": "same-origin" }), "check")).not.toThrow();
  });

  it.each([
    ["forged addresses in front of the real one", (i: number) => `1.1.1.${i}, 9.9.9.9`],
    ["many IPv6 addresses from one home", (i: number) => `2001:db8:1:2::${i + 1}`],
  ])("is not fooled by %s", (_name, addressFor) => {
    const ask = (i: number) => guardRequest(request({ "x-forwarded-for": addressFor(i) }), "check");
    for (let i = 0; i < VISITOR_LIMITS.check.perWindow; i++) ask(i);
    expect(() => ask(99)).toThrow("RATE_LIMITED");
  });

  it("counts questions separately from checks", () => {
    const from = request({ "x-forwarded-for": "7.7.7.7" });
    for (let i = 0; i < VISITOR_LIMITS.check.perWindow; i++) guardRequest(from, "check");
    expect(() => guardRequest(from, "check")).toThrow("RATE_LIMITED");
    expect(() => guardRequest(from, "ask")).not.toThrow();
  });

  it("keeps different homes apart", () => {
    expect(guardRequest(request({ "x-forwarded-for": "2001:db8:1:3::1" }), "check")).not.toBe(guardRequest(request({ "x-forwarded-for": "2001:db8:1:4::1" }), "check"));
  });
});

describe("spending limits", () => {
  it("caps each budget per window and per day, then recovers", async () => {
    vi.resetModules();
    const { allowPaidCall } = await import("@/lib/server/rate-limit");
    const { perWindow, perDay } = PAID_LIMITS.checking;
    let now = 0;
    for (let used = 0; used < perDay; used++) {
      if (used > 0 && used % perWindow === 0) {
        expect(allowPaidCall("checking", now)).toBe(false);
        now += WINDOW_MS;
      }
      expect(allowPaidCall("checking", now)).toBe(true);
    }
    expect(allowPaidCall("checking", now + WINDOW_MS)).toBe(false);
    // Questions and letters have their own budget, so they still work.
    expect(allowPaidCall("writing", now + WINDOW_MS)).toBe(true);
    expect(allowPaidCall("checking", DAY_MS)).toBe(true);
  });

  it("limits one visitor to a small part of a day's budget", async () => {
    vi.resetModules();
    const { allowVisitor } = await import("@/lib/server/rate-limit");
    let allowed = 0;
    for (let now = 0; now < DAY_MS; now += WINDOW_MS) {
      for (let i = 0; i < VISITOR_LIMITS.ask.perWindow; i++) allowed += allowVisitor("one", "ask", now) ? 1 : 0;
    }
    expect(allowed).toBe(VISITOR_LIMITS.ask.perDay);
    expect(allowed).toBeLessThan(PAID_LIMITS.writing.perDay / 5);
  });

  it("limits checks held in memory at once, and frees each place only once", () => {
    const mine = Array.from({ length: CHECKS_AT_ONCE_PER_VISITOR }, () => reserveCheck("a"));
    expect(() => reserveCheck("a")).toThrow("BUSY");
    const others = Array.from({ length: CHECKS_AT_ONCE - mine.length }, (_, i) => reserveCheck(`other-${i}`));
    expect(() => reserveCheck("late")).toThrow("BUSY");
    mine[0]();
    mine[0]();
    const next = reserveCheck("late");
    expect(() => reserveCheck("later")).toThrow("BUSY");
    for (const release of [...mine, ...others, next]) release();
    expect(() => reserveCheck("later")()).not.toThrow();
  });
});

describe("content policy", () => {
  it("allows scripts only with the one-time code, and data only to Haq", () => {
    const policy = contentPolicy("abc", false);
    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic';");
    expect(policy).toContain("connect-src 'self';");
    expect(policy).not.toContain("unsafe-eval");
    // A page built ahead of time has no one-time code, so the browser would block all its scripts.
    const pages = globSync("src/app/**/page.tsx").filter((path) => !path.includes("design"));
    expect(pages.filter((path) => !readFileSync(path, "utf8").includes('export const dynamic = "force-dynamic"'))).toEqual([]);
  });
});

describe("source code", () => {
  const files = globSync("src/**/*.{ts,tsx}").map((path) => ({ path, code: readFileSync(path, "utf8") }));

  it("never stores, logs or injects claim data", () => {
    const banned = /console\.|localStorage|sessionStorage|indexedDB|document\.cookie|writeFile|appendFile|dangerouslySetInnerHTML|innerHTML|\beval\(/;
    expect(files.filter(({ code }) => banned.test(code)).map(({ path }) => path)).toEqual([]);
    // Google may keep papers for up to 55 days, so Haq may only promise what Haq itself does.
    const overclaims = /0 bytes stored|zero data stored|papers stay in memory|0 बाइट|0 బైట్లు/i;
    expect(files.filter(({ code }) => overclaims.test(code)).map(({ path }) => path)).toEqual([]);
  });

  it("keeps the API key and the expected results out of page code", () => {
    const outsideServer = files.filter(({ path }) => !path.startsWith("src/lib/server/"));
    expect(outsideServer.filter(({ code }) => code.includes("GEMINI_API_KEY")).map(({ path }) => path)).toEqual([]);
    expect(files.filter(({ code }) => code.includes("Expected_results")).map(({ path }) => path)).toEqual([]);
  });
});
