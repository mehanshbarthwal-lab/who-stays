<div align="center">

# Who Stays?

**Verbatim verified consumer app review and subscription pricing diligence workbench**

[![Runtime](https://img.shields.io/badge/Runtime-Node_20%2B_ESM-166534?style=for-the-badge)](#quick-start-and-verification)
[![Frontend](https://img.shields.io/badge/Frontend-Zero_Framework_HTML_CSS_JS-1E40AF?style=for-the-badge)](#architecture-and-flow)
[![Dependencies](https://img.shields.io/badge/NPM_Packages-0_Runtime_Deps-16181D?style=for-the-badge)](#feature-catalog-and-guardrails)
[![Proof_Gate](https://img.shields.io/badge/Proof_Check-Deterministic_Code-9A3412?style=for-the-badge)](#core-problem-and-value-proposition)

[Problem](#core-problem-and-value-proposition) · [Architecture](#architecture-and-flow) · [Features](#feature-catalog-and-guardrails) · [Quick Start](#quick-start-and-verification)

</div>

---

## Core Problem and Value Proposition

Early stage consumer investors frequently inspect public Google Play and Apple App Store reviews alongside multi year subscription pricing before speaking with founders. Generic Artificial Intelligence summaries fail this task in three predictable ways: they paraphrase or invent customer quotes, present single review complaints as broad truths, and ignore how non refundable upfront plans interact with monthly customer churn.

**Who Stays?** puts the working diligence ledger on the first screen with no login, no chat wrapper, and no black box investment score. Artificial Intelligence proposes candidate clusters (`Why people pay`, `Why they stay`, `Why they leave`), and deterministic JavaScript immediately audits every cited quote character for character against the raw review text.

> [!IMPORTANT]
> **Deterministic Proof Invariant:** Any quote returned by the language model that does not match an exact word boundary substring in the cited review (or omits an immediately preceding negation word) is dropped in code before rendering. Any reason backed by fewer than 3 verified reviews is marked `Not enough proof`.

> [!NOTE]
> **Methodological Limits:** Public store reviews are not a random sample of customers, and review counts are not market share. Odd date clusters and repeated phrases are flagged strictly as `Worth asking about`, never `fake`.

---

## Architecture and Flow

```mermaid
flowchart LR
    A["Ready Examples (Raji / Khyaal) or Pasted CSV / Lines"] --> B["parseReviewsInput (RFC 4180 + Multilingual UTF8 + PII Scrub)"]
    B --> C["api/analyze.js (100 Review & 30k Char Cap + Rate Guard)"]
    C --> D["Groq Primary (qwen/qwen3.8-27b) with OpenRouter Free Backup"]
    D --> E["verifyReasonsProof (Exact Substring & Negation Check in Code)"]
    B --> F["detectOddPatterns (Date Clusters & 5 Word Repeats in Code)"]
    G["Where Players Stop (Games) or Monthly/Yearly/Upfront Prices"] --> H["Achievement Funnel or computePriceCheck in Code"]
    E --> I["buildFounderQuestions (5 Evidence Linked Diligence Questions)"]
    F --> I
    H --> I
```

---

## Feature Catalog and Guardrails

| Module | File | Deterministic Guarantee |
|---|---|---|
| **Input & PII Scrubber** | `public/core.js` | Parses plain lines (preserving prose commas) or RFC 4180 CSV (`text,rating,date` with UTF 8 BOM and multiline quotes); scrubs emails, phone numbers, URLs, and handles; enforces max `100` reviews and `30,000` characters. |
| **Code Proof Check** | `public/core.js` | Maps folded Unicode characters back to exact UTF 16 offsets for XSS free `<mark>` highlighting; drops non matching, 1 word, duplicate ID, and negation stripped quotes; labels `< 3` verified reviews `Not enough proof`. |
| **Odd Patterns Check** | `public/core.js` | Flags single day groups of 6+ top ratings or `Recommended` reviews (noting how review picking can also cause date groups), near duplicate reviews (`Jaccard >= 0.72`), repeated 5 word phrases (ignoring product names), and rating reward mentions as `Worth asking about`. |
| **Upfront & Yearly Price Check** | `public/core.js` | Computes exact break even months versus monthly billing, checks optional yearly pricing (`5 x Rs 999 = Rs 4,995` zero savings check), and sums expected monthly revenue at `0%`, `2%`, `5%`, `10%`, and `Your assumption`. |
| **Serverless AI Proxy** | `api/analyze.js` | Random nonce prompt injection fencing (`<reviews_data_nonce>`), reason title sanitization against injected verdicts or scores, per visitor (`6/hr`) and daily (`35/day`) free quota guards, zero review storage, and strict Content Security Policy headers. |

---

## Quick Start and Verification

### 1. Prerequisites
* Node.js `20.x` or newer (zero npm install required; zero external runtime packages).
* Optional local `.env` (gitignored) with `GROQ_API_KEY` and `OPENROUTER_API_KEY` for live custom review sorting. Pre verified `Raji: An Ancient Epic, by Nodding Heads Games` and `Khyaal` examples run offline with zero keys.

### 2. Run Automated Verification Suite
```powershell
node tests/run_tests.mjs
```
Verifies the `Rs 99 / Rs 999 / Rs 4,995` price math (`50.5` month break even, `Rs 3,477` at `2%`, `Rs 1,889` at `5%`, `Rs 988` at `10%`, `Rs 0` savings vs 5 yearly payments), Hindi Devanagari proof offsets, prompt injection rejection, `100` vs `101` review caps, `429` and `503` graceful fallback, and zero leaked secrets across all project files.
