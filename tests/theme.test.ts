import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PALETTES, THEME, type Palette } from "@/config/theme";
import { cssVariables } from "@/lib/theme";

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** WCAG AA: 4.5 for text, 3 for control outlines and focus rings. */
const TEXT = 4.5;
const OUTLINE = 3;

const PAIRS: [front: keyof Palette, back: keyof Palette, minimum: number][] = [
  ["text", "background", TEXT],
  ["text", "surface", TEXT],
  ["text", "surfaceSubtle", TEXT],
  ["textMuted", "background", TEXT],
  ["textMuted", "surface", TEXT],
  ["textMuted", "surfaceSubtle", TEXT],
  ["primary", "background", TEXT],
  ["onPrimary", "primary", TEXT],
  ["onPrimary", "primaryHover", TEXT],
  ["secondary", "surface", TEXT],
  ["onSecondary", "secondary", TEXT],
  ["good", "goodSoft", TEXT],
  ["bad", "badSoft", TEXT],
  ["warn", "warnSoft", TEXT],
  ["info", "infoSoft", TEXT],
  ["text", "goodSoft", TEXT],
  ["text", "badSoft", TEXT],
  ["text", "warnSoft", TEXT],
  ["text", "infoSoft", TEXT],
  ["border", "background", OUTLINE],
  ["border", "surface", OUTLINE],
  ["focus", "background", OUTLINE],
  ["focus", "surface", OUTLINE],
];

describe.each(Object.entries(PALETTES))("%s palette", (_name, palette: Palette) => {
  it.each(PAIRS)("%s on %s is easy to see", (front, back, minimum) => {
    expect(contrast(palette[front], palette[back])).toBeGreaterThanOrEqual(minimum);
  });
});

describe("cssVariables", () => {
  it("names each variable after its group and token", () => {
    expect(cssVariables({ color: { textMuted: "#46536a" }, size: { body: "1.25rem" } })).toEqual({
      "--color-text-muted": "#46536a",
      "--size-body": "1.25rem",
    });
  });
});

describe("stylesheets", () => {
  const files = globSync("src/**/*.css").map((path) => ({ path, css: readFileSync(path, "utf8") }));
  const fontNames = readFileSync("src/config/fonts.ts", "utf8").match(/--[\w-]+/g) ?? [];
  const declared = files.flatMap(({ css }) => [...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  const known = new Set([...Object.keys(cssVariables(THEME)), ...fontNames, ...declared]);

  it.each(files)("$path uses only variables that exist", ({ css }) => {
    const used = [...css.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]);
    expect(used.filter((name) => !known.has(name))).toEqual([]);
  });

  it.each(files)("$path has no raw colours", ({ css }) => {
    expect(css.match(/#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\(/gi) ?? []).toEqual([]);
  });
});
