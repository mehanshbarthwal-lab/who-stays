---
name: Who Stays?
description: Calm consumer review, completion, and pricing diligence workbench in deep night blue, warm sandstone, and burnished gold.
colors:
  night-canopy: "#0F1D33"
  night-frieze: "#13243E"
  night-well: "#172A47"
  night-well-hover: "#20375C"
  night-action: "#132747"
  night-action-hover: "#1C3761"
  sheen-action: "#16335E"
  sheen-action-hover: "#1E4278"
  night-link: "#163B73"
  canopy-border: "#56729C"
  canopy-ink: "#F8F3E8"
  canopy-muted: "#E0D7C6"
  hero-night-deep: "#0B1526"
  gold-ornament: "#D6A449"
  gold-border: "#C59338"
  gold-ink: "#7A520B"
  gold-mark: "#F6DF9D"
  sandstone-canvas: "#F3ECE0"
  limestone-panel: "#FCF9F3"
  sandstone-well: "#E7DEC9"
  sandstone-hover: "#DDD1B8"
  stone-border: "#C7B89E"
  stone-border-strong: "#73644F"
  night-ink-1: "#101B2D"
  night-ink-2: "#334157"
  night-ink-3: "#4B586C"
  pay-ink: "#133970"
  pay-bg: "#EBF1FA"
  pay-border: "#B8CBE8"
  stay-ink: "#165B33"
  stay-bg: "#EAF5EE"
  stay-border: "#B4DBC2"
  leave-ink: "#8F2D14"
  leave-bg: "#FCEEE8"
  leave-border: "#EABFA9"
  warn-ink: "#6E470B"
  warn-bg: "#FBF3DC"
  warn-border: "#DEC07A"
typography:
  headline:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", \"Trebuchet MS\", sans-serif"
    fontSize: "1.6875rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", \"Trebuchet MS\", sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  kpi:
    fontFamily: "\"Commit Mono\", \"Cascadia Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.25
  subhead:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", \"Trebuchet MS\", sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.3
  bucket:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", \"Trebuchet MS\", sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  readout:
    fontFamily: "\"Commit Mono\", \"Cascadia Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", \"Trebuchet MS\", sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  compact:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", \"Trebuchet MS\", sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "\"Commit Mono\", \"Cascadia Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  xs: "3px"
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.night-action}"
    textColor: "{colors.limestone-panel}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.night-action-hover}"
  button-secondary:
    backgroundColor: "{colors.limestone-panel}"
    textColor: "{colors.night-ink-1}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
  card-ledger:
    backgroundColor: "{colors.limestone-panel}"
    textColor: "{colors.night-ink-1}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Who Stays?

## Overview

**Creative North Star: "The Night Courtyard Ledger"**

Who Stays? operates in `Operate` mode as an evidence first consumer research workbench. Visual inspiration adapts the calm monumental contrast of the free MotionSites *Stratum* (`monolith-hero`) composition into an original domain neutral diligence tool: a deep night blue architectural canopy anchors navigation and methodological limits at the top, separated by our own hand drawn geometric stepwell (`baori`) crest and carved lattice (`jali`) frieze from a warm daylight sandstone reading workbench below.

Every long review excerpt, pricing input, and odd pattern sits on high contrast warm limestone sheets (`16.42:1` primary ink contrast) so an investor scanning 120 reviews on an office laptop (`1280px`) or a `375px` phone reaches the first verified result in under 10 seconds without eye strain. All architectural ornaments are pure geometric line work authored by us, with zero studio game art, logos, characters, or screenshots, ensuring the tool feels equally natural for subscription apps (*Khyaal*), story games (*Raji: An Ancient Epic*), and custom pasted CSVs.

**Key Characteristics:**
* Deep night blue top canopy (`#0F1D33`) paired with warm sandstone (`#F3ECE0`) and limestone (`#FCF9F3`) reading sheets.
* Sparse burnished gold (`#D6A449` on dark, `#7A520B` text on light, `#F6DF9D` verbatim quote wash) reserved strictly for architectural line work, active selection trim, and verified quote highlights.
* Original geometric SVG stepwell arch mark and `8px` lattice frieze drawn in code with zero external assets or loosened Content Security Policy headers.
* Three purposeful compositor friendly motion cues gated behind `@media (prefers-reduced-motion: no-preference)`.

## Colors

The palette pairs deep Indian night blue architectural framing with sunlit sandstone reading surfaces and restrained brass gold details.

### Primary
* **Deep Night Canopy** (`#0F1D33`): Anchors the top header bar with `15.26:1` contrast against warm ivory text (`#F8F3E8`).
* **Night Action Indigo** (`#132747`): Fills the active dataset tab, primary submit button, and assumption chart bar (`14.18:1` contrast with `#FCF9F3`).
* **Night Ledger Link** (`#163B73`): Interactive links across limestone and warning callouts (`10.48:1` on limestone, `9.94:1` on amber callout).

### Secondary
* **Burnished Brass Ornament** (`#D6A449`): Geometric architectural SVG strokes and subtle active tab trim on dark night blue (`7.45:1` contrast on `#0F1D33`).
* **Inscribed Gold Ink** (`#7A520B`): Accessible dark gold accent text on light limestone surfaces (`6.58:1` contrast).
* **Warm Gold Quote Wash** (`#F6DF9D`): Verbatim `<mark>` background inside verified review excerpts (`13.12:1` contrast with `#101B2D`).

### Tertiary
* **Courtyard Jade** (`#165B33` on `#EAF5EE`): Semantic tag for `Why they stay` (`7.29:1` contrast).
* **Terracotta Sandstone** (`#8F2D14` on `#FCEEE8`): Semantic tag for `Why they stop playing` / `Why they leave` and drop off bars (`7.26:1` contrast).
* **Amber Ledger Caution** (`#6E470B` on `#FBF3DC`): `Worth asking about` and `Not enough proof` badges (`7.38:1` contrast).

### Neutral
* **Carved Sandstone Canvas** (`#F3ECE0`): Page background ground.
* **Fine Limestone Sheet** (`#FCF9F3`): Primary reading cards, open quote drawers, and ledger columns.
* **Recessed Sandstone Well** (`#E7DEC9`): Input wells, chart tracks, and audit pills.
* **Carved Stone Border** (`#C7B89E` structural hairline; `#73644F` interactive control boundary at `4.88:1` to `5.45:1` non text contrast).
* **Night Slate Inks** (`#101B2D` primary ink, `#334157` secondary prose at `9.82:1`, `#4B586C` metadata and placeholders at `6.86:1`).

### Named Rules
**The Sparse Gold Rule.** Burnished gold appears only in the geometric crest, the `8px` canopy lattice border, subtle `1px` active trim, and verbatim `<mark>` quote highlights; never fill large cards or buttons with gold.
**The Daylight Proof Rule.** Long review text, numeric inputs, and founder questions always sit on light limestone or sandstone surfaces (`>= 9.8:1` body contrast), never on dark night blue backgrounds.

## Typography

**Display Font:** `"Source Sans 3", "Atkinson Hyperlegible", "Segoe UI", "Trebuchet MS", sans-serif`
**Body Font:** `"Source Sans 3", "Atkinson Hyperlegible", "Segoe UI", "Trebuchet MS", sans-serif`
**Label/Mono Font:** `"Commit Mono", "Cascadia Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

**Character:** One clear, legible humanist sans family carries every heading, control, and review excerpt without external font requests, paired with tabular monospace numerals for counts, rupees, percentages, dates, and review IDs.

### Hierarchy
* **Headline** (`600`, `1.6875rem`, `1.15`): Product title in the night canopy header.
* **Title** (`600`, `1.3125rem`, `1.25`): Workbench section headings (`Why people buy, stay, and stop playing`, `Where players stop`, `Odd patterns in code`).
* **Body** (`400`, `0.875rem`, `1.55`): Explanations, review quotes, and founder questions (`68ch` to `75ch` max prose measure).
* **Label** (`500`, `0.75rem`, `1.4`): Tabular monospace badges, review IDs, timestamps, and chart values.

### Named Rules
**The Tabular Proof Rule.** Every count, currency figure, percentage, date, and review ID uses `font-variant-numeric: tabular-nums` so numbers align cleanly across rows.

## Layout

Single column max width `1400px` centered workbench (`24px` desktop inline padding, `14px` on `375px` phones) with a strict `4px` spacing grid (`8px`, `12px`, `16px`, `20px`, `24px`). The first viewport presents the compact night blue canopy, the always visible methodological limits strip, the three one click dataset tabs, and the top of the three column reasons ledger (`1` column below `860px`). Below the reasons ledger sits an asymmetric two column split (`1.3fr` `Where players stop` or `Price check` beside `1fr` `Odd patterns in code`), followed by the two column `Five founder diligence questions` grid.

## Elevation & Depth

Depth comes primarily from warm tonal layering across sandstone (`#F3ECE0`), recessed wells (`#E7DEC9`), and limestone sheets (`#FCF9F3`), supported by a quiet warm offset shadow on primary panels.

### Shadow Vocabulary
* **Panel Rest** (`box-shadow: 0 2px 10px rgba(16, 27, 45, 0.05)`): Separates limestone sheets gently from the sandstone canvas.
* **Gold Trim Inset** (`box-shadow: inset 0 -2px 0 #D6A449`): Marks the selected dataset button without shifting layout geometry.

### Named Rules
**The Still Geometry Rule.** Hover and active states change color and border contrast without translating or resizing controls, preventing pointer flicker during rapid review inspection.

## Shapes

Panels use softly carved `14px` outer corners (`10px` on inner disclosure rows and KPI tiles, `6px` on buttons, inputs, and tags) with full `1px` structural borders. Architectural identity lives in our custom inline `<svg>` stepwell cusped arch emblem (`26px` square) and an `8px` repeating geometric `jali` diamond lattice frieze under the night blue header canopy, echoed by a tiny `18px` geometric diamond divider accent beside section headers.

## Components

### Buttons
* **Shape:** Crisp `6px` radius with `>= 40px` desktop height and `>= 44px` mobile touch targets.
* **Primary:** Night Action Indigo (`#132747`) background, `#FCF9F3` text, `8px 16px` padding, subtle bottom gold inset (`#D6A449`) on the active source tab.
* **Hover / Focus:** Shifts to `#1C3761` over `150ms`; `:focus-visible` draws a `2px` `#163B73` (or `#D6A449` inside the dark canopy) outline at `2px` offset.
* **Secondary:** Limestone (`#FCF9F3`) surface with `1px` `#73644F` accessible border (`5.45:1` contrast) and `#101B2D` ink.

### Chips
* **Style:** Sandstone well or limestone pill (`6px` radius, `1px` `#73644F` border, monospace tabular text).
* **State:** Selected leaving rate preset chip uses `#EBF1FA` tint, `#133970` ink, and `1px` `#133970` border.

### Cards / Containers
* **Corner Style:** `14px` on primary ledger panels, `10px` on `<details>` reason disclosures and quote cards.
* **Background:** Fine Limestone (`#FCF9F3`) over Carved Sandstone (`#F3ECE0`).
* **Shadow Strategy:** `0 2px 10px rgba(16, 27, 45, 0.05)` with full `1px` `#C7B89E` border.
* **Internal Padding:** `20px` desktop, `14px` mobile (`<= 560px`).

### Inputs / Fields
* **Style:** `1px` `#73644F` border (`>= 4.88:1` contrast) over `#FCF9F3` limestone background, `6px` radius (`10px` on `<textarea>`).
* **Focus:** `2px` solid `#163B73` outline with `2px` offset.
* **Error / Disabled:** `:user-invalid` shifts border to `#8F2D14`; disabled submit button dims to `0.65` opacity with `wait` cursor.

### Navigation
* **Canopy Top Bar:** Deep night blue (`#0F1D33`) bar with custom gold stepwell arch mark, product title, one line subtitle, and dark well jump pills (`#172A47` fill, `#56729C` `3.44:1` border, `#F8F3E8` label, gold tabular count). Unsticks below `760px` so mobile viewports keep full vertical reading room.

### Signature Proof Disclosure & Purposeful Motion
* **Native Proof Disclosure (`<details class="reason-item">`):** Expands natively via click, tap, keyboard `<Enter>`, and browser Find in page.
* **Engine D Soft Edged Media & Liquid Glass Stage:**
  1. **Compact Stepwell Courtyard Hero (`<= 60%` viewport height):** Pairs edge feathered ambient night stepwell media (`/media/hero-courtyard.webp` poster + desktop `/media/hero-courtyard.mp4` silent loop) with a directional night blue reading scrim (`>= 12.6:1` subtitle contrast, `>= 15.8:1` headline contrast), a zero shift `.ms-sheen-cta` primary action (`See the Raji example`), a specular rimmed `.ms-liquid-glass` secondary action (`Paste reviews`), and a keyboard accessible `Pause motion` toggle button.
  2. **Architectural Section & Colophon Bands (Zero Media Behind Data):** A compact carved sandstone frieze banner frames only the `Five founder diligence questions` heading while all 5 question cards, review quotes, numbers, and charts sit on solid high contrast limestone and sandstone sheets. A quiet antique gold stepwell inlay band closes the page footer.
  3. **Zero Byte Mobile & Reduced Motion Guarantee:** Viewports up to `767px` wide and users with `prefers-reduced-motion: reduce` render only the optimized `.webp` still images (`0` video bytes requested). On desktop with motion enabled, lower videos lazy load via `IntersectionObserver` (`220px` margin) and a single winner playback arbiter plays only the one video currently most visible on screen.
* **Engine E Scroll Entry & Micro Polish (`@media (prefers-reduced-motion: no-preference)` only, `opacity: 1` preserved):**
  1. **Zero Hidden Text Rule:** Every text node, card, and chart readout keeps `opacity: 1` from initial render onward (`translateY` settle only, never `opacity: 0`), preserving native browser scrolling with zero 3D transforms and zero scroll scrubbed video.
  2. **`Where players stop` single draw:** SVG milestone bars scale smoothly from `scaleX(0)` to `scaleX(1)` (`460ms` `cubic-bezier(0.16, 1, 0.3, 1)`) on the first render only, while numeric percentage readouts stay permanently visible.
  3. **Soft quote highlight:** Opening a `<details class="reason-item">` illuminates each `<mark>` from warm limestone to `#F6DF9D` gold wash over `420ms` without hiding quote text.

## Do's and Don'ts

### Do:
* **Do** keep all motion and ambient video strictly inside `@media (prefers-reduced-motion: no-preference)` and desktop viewports (`>= 768px`), serving crisp `.webp` still photography on phones and reduced motion setups.
* **Do** author all Indian architectural geometry and Google Flow architectural loops as original uninhabited stepwell, sandstone, and gold compositions with zero people, gods, text, logos, or borrowed game artwork.
* **Do** preserve strict `Content-Security-Policy` (`default-src 'none'; script-src 'self'; style-src 'self'; media-src 'self'`) with zero inline `style` attributes and zero external font or script requests.

### Don't:
* **Don't** use any artwork, logo, character, or screenshot from *Raji* or any studio.
* **Don't** place video behind review quotes, numeric inputs, charts, or question cards, and never hijack native scrolling, hide text at `opacity: 0`, or add 3D card tilts.
* **Don't** place dense review paragraphs or form fields on dark backgrounds that slow down daylight reading.
