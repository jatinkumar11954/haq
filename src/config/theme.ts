import type { Verdict } from "@/lib/facts";

/** The only place colours, text sizes and corner sizes are set. Fonts are in `fonts.ts`. */

export type Tone = "good" | "bad" | "warn" | "info";

export type Palette = {
  background: string;
  surface: string;
  /** Subtle recessed paper surface for KPI tiles, tabs and secondary strips. */
  surfaceSubtle: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  /** Outline of something you can press. */
  border: string;
  /** Quiet edge of a sheet of paper. */
  divider: string;
  /** See-through marker over quoted words. */
  highlight: string;
  focus: string;
} & Record<Tone | `${Tone}Soft`, string>;

export const PALETTES = {
  /** Green for hope and action, navy for trust, warm cream to keep a stressful page calm. */
  trust: {
    background: "#f6f1e7",
    surface: "#fffefa",
    surfaceSubtle: "#efe8da",
    text: "#15233b",
    textMuted: "#435169",
    primary: "#0a6849",
    primaryHover: "#075239",
    onPrimary: "#ffffff",
    secondary: "#15233b",
    onSecondary: "#ffffff",
    border: "#7a6f5c",
    divider: "#d4c7ae",
    highlight: "#ffd60073",
    focus: "#1456c4",
    good: "#0b5a41",
    goodSoft: "#dcebe1",
    bad: "#9c2a16",
    badSoft: "#fae3dc",
    warn: "#7a4a00",
    warnSoft: "#fbecc8",
    info: "#1d4978",
    infoSoft: "#e0eaf4",
  },
  /** For readers with low vision, or a phone in bright sunlight. */
  highContrast: {
    background: "#ffffff",
    surface: "#ffffff",
    surfaceSubtle: "#f2f2f2",
    text: "#000000",
    textMuted: "#333333",
    primary: "#004d36",
    primaryHover: "#003324",
    onPrimary: "#ffffff",
    secondary: "#000000",
    onSecondary: "#ffffff",
    border: "#000000",
    divider: "#000000",
    highlight: "#ffd60073",
    focus: "#0040c0",
    good: "#004d36",
    goodSoft: "#e6f5ee",
    bad: "#8a1200",
    badSoft: "#fdeae6",
    warn: "#5c3700",
    warnSoft: "#fff3d6",
    info: "#0b3a6b",
    infoSoft: "#e8f1fb",
  },
} satisfies Record<string, Palette>;

export const THEME = {
  /** Change this one name to recolour the whole app. */
  color: PALETTES.trust as Palette,
  size: {
    heading: "2.35rem",
    title: "1.4rem",
    body: "1.125rem",
    small: "0.95rem",
  },
  radius: {
    control: "0.375rem",
    card: "0.625rem",
    pill: "999px",
  },
};

/** Tone is from the family's side: a wrong rejection is good news for them. */
export const VERDICT_TONES: Record<Verdict, Tone> = {
  LOOKS_WRONG: "good",
  LOOKS_VALID: "bad",
  COST_WARNING: "warn",
  NEED_MORE_PAPERS: "info",
};
