---
name: haq-ui-ux
description: >-
  Domain-specific UI/UX design system, accessibility, and engineering skill for Haq
  (Family Claim Checker and Hospital TPA Admin Desk). Combines frontend-design,
  web-design-guidelines, Stitch DESIGN.md tokens, and Google modern-web-guidance
  with Haq's strict privacy, proof, and trilingual (EN/HI/TE) guardrails.
---

# Haq UI/UX Design & Engineering Skill

Use this skill whenever designing, redesigning, or auditing any Haq screen, component, or stylesheet.

## 1. Visual Direction: Paper-and-Ink Proof Dossier

Haq serves worried Indian families and busy hospital TPA desks. It must feel like a calm, authoritative legal-aid dossier — never a flashy SaaS marketing page.

- **Palette source of truth:** `src/config/theme.ts` (`PALETTES.trust` and `PALETTES.highContrast`). Zero raw hex/rgb/hsl colors in `.css` files (enforced by `tests/theme.test.ts`).
- **Signature visual anchor:** Physical paper-and-ink evidence — angled verdict stamps, yellow highlighter quotes matching the scanned PDF highlights, and a segmented Proof Meter showing exact verified vs. failed facts.
- **Hierarchy without clutter:** Use crisp hairline rules (`--color-divider`), subtle tonal surface shifts (`--color-background` vs `--color-surface` vs `--color-surface-subtle`), and deliberate typography scale rather than heavy drop shadows or ALL-CAPS eyebrow noise.
- **Dual-audience clarity:**
  - **Family view (`/`)**: Single focused task per screen, generous touch targets (`>= 48px`), plain sentences, calm spacing, effortless switching between English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`).
  - **Hospital TPA Desk (`/hospital`)**: High-signal shift queue with KPI counts (`tabular-nums`), verdict filters, split-pane case inspector, Hospital-vs-Insurer missing-document ownership, pre-admission room-rent savings preview, and live-case upload into ephemeral memory.

## 2. Non-Negotiable Haq Product Guardrails

1. **Zero storage:** Never use `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, disk writes, or `console.*` in `src/` (`tests/security.test.ts`). Hospital shift queues live strictly in browser memory with an always-visible "Clear desk / Delete now" action.
2. **Proof before verdicts:** Every displayed verdict shows its deterministic Proof Meter (`X facts checked, Y proven`), names every failed fact with the paper needed, and shows exact quotes + page numbers.
3. **Honest demo labelling:** Saved sample cases always show the sticky *"Not live AI"* banner and never masquerade as live Gemini output.
4. **No auto-sending:** Letters always remind the user/staff that Haq never sends anything automatically.
5. **Trilingual parity:** Every new user-facing string exists in English, Hindi, and Telugu (`src/lib/i18n.ts`, `src/lib/text/en.ts`, `hi.ts`, `te.ts`, `src/lib/hospital-text.ts`).
6. **Blackout canvas invariant:** Never add CSS `border` to `.blackout` `<canvas>` — borders offset pointer coordinates (`docs/DEVELOPMENT.md`).

## 3. Modern Web & Accessibility Standards

Apply rules from `modern-web-guidance` and `web-design-guidelines`:

- **Landmarks & Skip Link:** Provide a skip link to main content, one `<h1>` per view, sequential headings (`h1` -> `h2` -> `h3`), and `<header>`, `<nav aria-label="...">`, `<main>`, `<aside>` landmarks.
- **WCAG AA+ Contrast:** Every text pair >= 4.5:1, control outlines & focus rings >= 3:1 across both `trust` and `highContrast` palettes (`tests/theme.test.ts`).
- **Focus & Keyboard:** Visible `:focus-visible` outlines (`outline` + `outline-offset`), never `outline: none` without replacement. Support keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`) on tablists.
- **Tabs (`modern-web-guidance`):** Use `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, and a non-color active indicator (border underline via `::after`) so Forced Colors Mode stays legible.
- **Accordions (`modern-web-guidance`):** Use native `<details>`/`<summary>`, never nest headings inside `<summary>`, place custom disclosure chevrons *before* the label, and animate only under `prefers-reduced-motion: no-preference`.
- **Responsive Tables (`modern-web-guidance`):** Semantic `<table>` with `<caption>`, `<th scope="col|row">`, `font-variant-numeric: tabular-nums`, and keyboard-scrollable wrapper (`tabIndex={0}`, `role="region"`).
- **Touch & Motion:** `touch-action: manipulation` on buttons/controls (keeping `touch-action: none` strictly on blackout canvas). Never `transition: all`; list explicit properties and respect `prefers-reduced-motion: reduce`.
- **Typography:** Proper ellipsis `…`, curly quotes, `text-wrap: balance` on headings, `translate="no"` on the `Haq` brand mark, and generous line-height (`1.3`+) for Hindi and Telugu scripts.

## 4. Verification Checklist

Before finishing any UI change:
1. Run `npm run lint && npm run typecheck && npm test && npm run build`.
2. Inspect both `/` and `/hospital` at `375px` (phone) and `1280px` (desktop) in a live browser.
3. Verify zero horizontal overflow, zero console errors, all 3 languages (`en`, `hi`, `te`), and working "Delete now" / "Clear desk".
