# Who Stays? — Architecture, Design Contract, and Implementation Specification

## 1. Scope & Product Truth
**Who Stays?** helps consumer investors inspect public reviews, player completion drop off, and subscription pricing in under one minute. The first screen is the working tool itself (no marketing hero, no sign up, no numerical score, no invest verdict, and zero mention of any venture firm in code or copy).

### Direction Contract (Operate Mode, Code-Led)
- **THESIS:** An archival diligence ledger where every AI reason must earn its place by passing a deterministic verbatim substring check against raw reviews, turning qualitative customer reviews, game achievement drop offs, and multi year pricing into checkable founder questions on one screen.
- **OWN-WORLD:** Daylight archival paper canvas (`#F6F5F1`), crisp white ledger sheets (`#FFFFFF`), recessed warm stone panels (`#ECEAE3`), `1px` hairlines (`#D6D3C9`), high contrast charcoal ink (`#16181D`), monospace tabular numerals (`tabular-nums`), and one deep cobalt ledger accent (`#1E40AF`), with toned semantic tags (`#1E40AF` Buy/Pay, `#166534` Stay, `#9A3412` Stop playing/Leave, `#78350F` Worth asking about).
- **STORY:** Visitor lands on a live pre verified dataset (`Raji: An Ancient Epic` with 120 multilingual Steam reviews and official Steam achievement drop off bars, switchable in one click to `Khyaal` with subscription price math, or `Paste / CSV`), understands in under 10 seconds why users buy or pay, stay, or stop/leave, taps any reason to inspect the exact highlighted review excerpts behind it, and leaves within 60 seconds with five specific founder questions.
- **FIRST VIEWPORT:** Compact single row header + persistent `Limits` strip + dataset switcher (`Raji: An Ancient Epic`, `Khyaal`, `Paste reviews or CSV`) + three column Reasons Ledger with native `<details>` proof disclosures ready to tap above the fold on desktop (`1280x800`) and stacked cleanly at `375px`.
- **FORM:** Code led Operate workbench (`seed: none (pinned)`).
- **FINISH:** Unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## 2. Minimal Architecture (Ponytail Selection)
- Plain semantic HTML (`public/index.html`), CSS (`public/styles.css`), shared zero dependency deterministic module (`public/core.js`), UI controller (`public/app.js`), pre verified static examples (`public/examples/raji.json` and `public/examples/khyaal.json`), and one Node.js Vercel Serverless Function (`api/analyze.js`).
- Primary model: **Groq `qwen/qwen3.8-27b`**; Backup model: **OpenRouter `openrouter/free`** (`NVIDIA` excluded).
