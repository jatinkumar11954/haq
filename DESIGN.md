# Design System: Haq (Family Claim Checker & Hospital TPA Desk)

## 1. Visual Theme & Atmosphere
Calm, authoritative, paper-and-ink clarity. Designed for stressed Indian families checking a rejected health insurance claim on a phone, and for hospital TPA/billing coordinators triaging multiple claims in a single shift. Warm parchment surfaces soften anxiety while deep forest-emerald actions and crisp ink-navy typography establish institutional trust.

## 2. Color Palette & Roles (`src/config/theme.ts`)

### Trust Palette (Default)
- **Warm Parchment (`#f6f1e7`)** — Page canvas background; lowers screen glare and keeps stressful medical/financial information calm.
- **Crisp Paper White (`#fffefa`)** — Elevated card and document surface; cleanly frames proof quotes, forms, and case details.
- **Soft Linen (`#efe8da`)** — Subtle recessed surface for secondary strips, KPI tiles, and inactive tab wells.
- **Ink Navy (`#15233b`)** — Primary body copy, headings, and secondary action borders; high legibility across Latin, Devanagari, and Telugu scripts.
- **Slate Ink (`#435169`)** — Muted helper copy, timestamps, disclaimers, and metadata (WCAG AA compliant on both parchment and paper white).
- **Deep Forest Emerald (`#0a6849`, hover `#075239`)** — Primary brand accent, hero field, and primary CTAs; communicates grounded hope and action.
- **Pure White (`#ffffff`)** — High-contrast text on emerald and navy controls.
- **Warm Stone (`#7a6f5c`)** — Control borders and input outlines (>= 3:1 contrast).
- **Aged Paper Rule (`#d4c7ae`)** — Hairline dividers between cards, table rows, and document sections.
- **Highlighter Yellow (`#ffd60073`)** — Semi-transparent evidence marker matching quoted sentences to highlighted regions on scanned PDFs.
- **Cobalt Focus (`#1456c4`)** — High-visibility keyboard focus ring (`4px` outline with `3px` offset).

### Semantic Verdict & Status Tones
- **Verified / Favourable (`#0b5a41` on `#dcebe1`)** — Wrongful rejections (`LOOKS_WRONG`) and rooms within policy limit (`ROOM_WITHIN_LIMIT`).
- **Rejection Stands / Alert (`#9c2a16` on `#fae3dc`)** — Valid rejections (`LOOKS_VALID`) and inline error alerts.
- **Cost Caution / Sample Notice (`#7a4a00` on `#fbecc8`)** — Room-rent proportionate deductions (`COST_WARNING`) and the sticky *"Not live AI"* sample ribbon.
- **Papers Needed / Info (`#1d4978` on `#e0eaf4`)** — Incomplete evidence (`NEED_MORE_PAPERS`) and neutral guidance callouts.

### High-Contrast Palette (`PALETTES.highContrast`)
- Pure white surfaces (`#ffffff`), true black ink (`#000000`), and darkened semantic accents (`>= 7:1` where possible) for low-vision readers and bright outdoor sunlight.

## 3. Typography Rules (`src/config/fonts.ts`)
- **Headings & Brand:** `Rubik` (bold 700), tight display leading (`1.12` Latin, `1.3` Hindi/Telugu), `text-wrap: balance`, `font-variant-numeric: tabular-nums` for all financial figures and counts.
- **Body & Multilingual UI:** `Mukta` (400, 600, 700) paired with `Noto Sans Telugu` for clean Devanagari and Telugu rendering. Base size `1.125rem` (`18px`) on mobile and desktop with `1.6` line-height for effortless reading under stress.
- **Small / Metadata:** `0.9375rem` (`15px`) minimum — never tiny illegible micro-copy.

## 4. Component Stylings
- **Buttons:** Tactile `>= 3.25rem` (`52px`) minimum height on mobile, crisp `0.375rem` rounded corners, `2px` border weight, explicit hover/active color shifts (no `transition: all`).
- **Cards & Proof Dossiers:** Crisp paper-white containers with `1px` aged-paper hairline borders, `0.625rem` corners, and subtle top/left tonal accents for verdict banners — avoiding murky SaaS drop shadows.
- **Verdict Stamp & Proof Meter:** Angled ink-stamp verdict title paired with a segmented progress bar (`X facts checked, Y proven`) that surfaces any failed facts immediately.
- **Inputs & Textareas:** High-contrast `2px` warm-stone borders on crisp white surfaces, full hit-area `<label>` wrappers for checkboxes/radios.
- **Tables & Tabs:** Semantic `<table>` with `tabular-nums` right-aligned rupee columns; single-row scrollable `tablist` with a `3px` solid underline indicator (`::after`) for Forced Colors Mode resilience.

## 5. Layout Principles
- **Family Flow (`/`):** Focused single-column reading measure (`max-width: 38rem`, expanded to `72rem` split hero on desktop) so worried family members never face competing menus.
- **Hospital TPA Desk (`/hospital`):** Full-width clinical workbench (`max-width: 82rem`) featuring a compact top utility bar, 4-card shift KPI strip, filterable case queue on the left (`22rem`), and a rich multi-tab case inspector on the right — collapsing cleanly into a single stack below `64rem` with zero horizontal overflow at `375px`.
