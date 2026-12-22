---
name: Who Stays?
description: Domain neutral customer review, retention, and pricing workbench on cool studio grey with white panels and semantic blue, green, and red sphere signals.
colors:
  page-grey: "#E9EEF1"
  panel-white: "#FFFFFF"
  well-grey: "#F2F5F7"
  hover-grey: "#E1E7EC"
  border-soft: "#CFD8DF"
  border-strong: "#6A7885"
  ink-1: "#11161C"
  ink-2: "#36414C"
  ink-3: "#515F6C"
  control-dark: "#11161C"
  control-dark-hover: "#242E38"
  mark-bg: "#DCE4EC"
  notice-bg: "#F2F5F8"
  notice-border: "#B9C5D0"
  notice-ink: "#27323D"
  dot-grey-1: "#9AA6B2"
  dot-grey-2: "#AEB8C2"
  dot-grey-3: "#B5BFC8"
  buy-ink: "#1B4478"
  buy-dot: "#29568F"
  buy-bg: "#EEF4FB"
  buy-border: "#BDD1EA"
  stay-ink: "#1D5A3B"
  stay-dot: "#2B6B49"
  stay-bg: "#EDF6F1"
  stay-border: "#B9DEC9"
  leave-ink: "#8C2725"
  leave-dot: "#9C3533"
  leave-bg: "#FCEFEF"
  leave-border: "#E8C0BF"
typography:
  display:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.5rem, 4.5vw, 3.625rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.032em"
  storyHeading:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.375rem, 2.1vw, 1.75rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.024em"
  lead:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.125rem, 1.55vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.022em"
  kpi:
    fontFamily: "\"Commit Mono\", \"Cascadia Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.25
  panelHeading:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
  bucket:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  compact:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "\"Source Sans 3\", \"Atkinson Hyperlegible\", \"Segoe UI\", system-ui, -apple-system, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "\"Commit Mono\", \"Cascadia Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "28px"
components:
  button-primary:
    backgroundColor: "{colors.control-dark}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  button-secondary:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink-1}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  card-panel:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink-1}"
    rounded: "{rounded.lg}"
    padding: "22px"
---

# Design System: Who Stays?

## Overview

**Visual Direction: "Tactile Signal Studio"**

Who Stays? combines a Persuade opening sequence with an Operate customer review workbench built for any consumer product: food delivery apps, subscriptions, services, or games. The visual world matches its physical sphere cinematography directly: a calm, cool studio paper ground (`#E9EEF1`), crisp white analytical panels (`#FFFFFF`), confident near black headings (`#11161C`), and three strictly reserved semantic signal colors matched to the matte ceramic spheres: blue for why people buy, green for why they stay, and red for why they leave.

All four outer edges of the opening video (`hero.mp4`) and the spring scrubbed canvas scroll story (`sort.mp4` frame sequence from `0.5s` to `6.5s`) dissolve seamlessly into `#E9EEF1` with zero visible rectangular boxes.

## Colors

### Neutral Ground & Typography
* **Studio Paper Grey** (`#E9EEF1`): Full page ground matched directly to the sphere plates so media floats without borders.
* **Analytical Panel White** (`#FFFFFF`): Primary reading panels and quote drawers (`18.1:1` contrast with `#11161C`).
* **Recessed Well Grey** (`#F2F5F7`) & **Hover Grey** (`#E1E7EC`): Quiet inner wells, inactive pills, and hover states.
* **Borders** (`#CFD8DF` structural hairline; `#6A7885` accessible control border at `>= 4.35:1` non text contrast).
* **Near Black Inks** (`#11161C` primary headings, body, and solid primary controls; `#36414C` secondary copy; `#515F6C` metadata and placeholders).
* **Neutral Quote Sweep** (`#DCE4EC`): Cool slate verbatim `<mark>` wash (`14.5:1` contrast with `#11161C`).

### Semantic Signal Colors (Strictly Reserved)
* **Why People Buy (Blue):** `#1B4478` text (`9.68:1` on white), `#29568F` sphere dot, `#EEF4FB` pill tint, `#BDD1EA` pill border.
* **Why They Stay (Green):** `#1D5A3B` text (`8.08:1` on white), `#2B6B49` sphere dot (also used as the staying dot in the icon and `/favicon.svg`), `#EDF6F1` pill tint, `#B9DEC9` pill border.
* **Why They Leave / Stop Playing (Red):** `#8C2725` text (`7.80:1` on white), `#9C3533` sphere dot, `#FCEFEF` pill tint, `#E8C0BF` pill border.

### Named Rules
**The Exclusive Signal Color Rule.** Blue, green, and red appear only where they mean Buy, Stay, or Leave. Primary buttons, active dataset tabs, focus rings, sliders, and quote highlights use neutral near black and cool slate. No purple, no gold, no glass blur, and no gradient text.

## Typography

* **Sans Family:** `"Source Sans 3", "Atkinson Hyperlegible", "Segoe UI", system-ui, -apple-system, sans-serif`
* **Tabular Mono Family:** `"Commit Mono", "Cascadia Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
* **Hierarchy:** Confident `700` display title (`clamp(2.5rem, 4.5vw, 3.625rem)`), `1.5rem` tool section headings, `1.0625rem` bucket and label titles, `0.9375rem` readable prose, and tabular monospace numerals on all counts, percentages, dates, and rupee figures.

## Layout & Motion System

One shared timing system governs the entire product: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` with `--dur-fast: 140ms`, `--dur-base: 240ms`, and `--dur-reveal: 420ms`.

1. **Full Height Opening Screen (`100svh` desktop):** `hero.mp4` plays silently, rests on its final frame for 2.5s, then fades back and replays, with a visible `Pause motion` button. A sticky top bar of tabs links every section and marks the current one, with all four edges feathered into `#E9EEF1`. Left aligned title, lead sentence, and action buttons (`Paste reviews` and `See an example`) arrive sequentially in `640ms` (`< 1s`) over a soft borderless `#E9EEF1` radial paper veil so rolling white spheres never reduce contrast.
2. **Pinned Spring Canvas Scroll Story (`260svh` desktop):** Extracts `0.5s` to `6.5s` of `sort.mp4` as `120` WebP frames (`public/media/sort-seq/`), loaded lazily via `IntersectionObserver` only when needed and scrubbed forward and backward on `<canvas>` with a critically damped spring playhead (`omega = 8.5`). As the three sphere islands form, `Why they buy`, `Why they stay`, and `Why they leave` labels appear in ball free zones with zero numbers and an always visible `Skip to the tool` link. Native browser scroll speed is never altered or trapped.
3. **Workbench Micro Motion & Direct Deep Links:** Links carrying `?example=` jump straight to `#tool-workbench`. Below fold panels settle gently on arrival (`translate` only, keeping `opacity: 1` so text and numbers are always readable), `<details>` reason drawers slide open smoothly, verbatim `<mark>` highlights sweep across once on first open, and SVG chart bars grow once on first view.
4. **Phones (`<= 767px`) & Reduced Motion:** Render crisp `.webp` still images (`hero-end.webp` and `sort-end.webp`) with no pinned scroll and zero video or frame sequence downloads.
