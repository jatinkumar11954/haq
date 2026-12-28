import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";
import { HOME_TEXT, LANGUAGES } from "@/lib/i18n";

describe("health check", () => {
  it("reports ok and is never cached", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ status: "ok" });
  });
});

describe("home text", () => {
  it.each(LANGUAGES)("is complete in $name", ({ code }) => {
    expect(Object.values(HOME_TEXT[code]).every((value) => value.trim())).toBe(true);
  });
});
