# DESIGN.md: Who Stays?

## Surface Mode & Visual World
- **Mode:** `Operate` (consumer diligence workbench where the real product occupies the first viewport).
- **Physical Scene:** An associate on an early stage consumer desk opens the tool under bright office lighting on a laptop (`1280x800`) or on a `375px` phone between meetings to test an app's review claims and upfront subscription pricing in under 60 seconds.
- **Color Strategy:** `Restrained` archival daylight ledger palette (`#F6F5F1` paper ground, `#FFFFFF` active sheets, `#ECEAE3` recessed stone strips, `1px` `#D6D3C9` hairlines, `#16181D` primary ink at `14.8:1` contrast, `#1E40AF` cobalt ledger accent at `8.7:1` contrast).

## Color Tokens
| Token | Hex | Role & Contrast |
|---|---|---|
| `--bg-canvas` | `#F6F5F1` | Page archival paper ground |
| `--bg-panel` | `#FFFFFF` | Primary ledger containers |
| `--bg-subtle` | `#ECEAE3` | Persistent limits bar and neutral chart tracks |
| `--border` | `#D6D3C9` | `1px` hairline structural borders |
| `--ink-1` | `#16181D` | Primary copy & headings (`14.8:1` on white) |
| `--ink-2` | `#454954` | Secondary descriptions & labels (`8.3:1` on white) |
| `--ink-3` | `#616673` | Metadata, IDs & timestamps (`5.7:1` on white) |
| `--accent` | `#1E40AF` | Primary action, selected state & slider assumption bar (`8.7:1` with white) |
| `--pay-ink` / `--pay-bg` | `#1E40AF` / `#EFF4FF` | Why people pay tag |
| `--stay-ink` / `--stay-bg` | `#166534` / `#EDF7F0` | Why they stay tag |
| `--leave-ink` / `--leave-bg` | `#9A3412` / `#FEF2ED` | Why they leave tag |
| `--warn-ink` / `--warn-bg` | `#78350F` / `#FEF9E7` | Worth asking about & Not enough proof callouts |
| `--mark-bg` | `#FEF08A` | Verbatim substring match highlight inside raw review excerpts |

## Typography & Rhythm
- **Interface family:** `"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (`400`, `500`, `600` weights only; sentence case throughout; `text-wrap: balance` on headings; `68-75ch` max prose measure).
- **Numeric & code family:** `"JetBrains Mono", "Cascadia Mono", ui-monospace, monospace` with `font-variant-numeric: tabular-nums` on every count, price input, break even duration, date, and review ID.
- **Spacing grid:** Strict `4px` rhythm (`8px`, `12px`, `16px`, `20px`, `24px`); `>= 40px` desktop and `>= 44px` mobile touch heights.

## Signature Interaction & Motion
- **Signature Proof Disclosure:** Native HTML `<details class="reason-item">` rows expand on click, tap, `<Enter>`, or browser Find in page (`Ctrl+F`) to show the exact de identified review cards with character accurate `<mark>` spans sliced from deterministic code indices.
- **Motion:** `150ms` explicit property transitions (`background-color`, `border-color`, `color`, chevron `transform`), immediately disabled under `@media (prefers-reduced-motion: reduce)`.
