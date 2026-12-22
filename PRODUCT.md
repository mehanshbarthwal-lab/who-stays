# Who Stays?

## Product Purpose
Who Stays? is a browser research tool for early stage consumer investors. Given public store reviews for a consumer app or game (plus subscription prices when applicable), it sorts reviews into why people buy or pay, why they stay, and why they stop playing or leave, verifies every AI cited quote in deterministic code, flags review date clusters and repeated wording worth asking about, visualizes where players stop or tests upfront versus monthly and yearly pricing math, and generates five evidence linked founder diligence questions.

## Target User & Physical Scene
An investor on a consumer diligence desk opens the tool on a laptop under daylight office lighting (or on a 375 px phone between meetings) to inspect an app or game within 60 seconds without creating an account.

## Non-Negotiable Constraints
1. No mention of any specific venture firm anywhere in the UI, copy, metadata, or source code.
2. No logins, saved history, chat interface, payments, numerical investment scores, or invest / do not invest verdicts.
3. Every quote proposed by AI is checked in deterministic JavaScript (`public/core.js`) as an exact normalized substring of the cited review; non matching quotes are dropped automatically, and any reason supported by fewer than 3 verified reviews is marked `Not enough proof`.
4. Odd patterns (top rating date clusters and repeated phrasing) are computed in deterministic code and framed strictly as `Worth asking about`, never `fake`.
5. For subscription apps (`Khyaal`), Price check runs in deterministic code with monthly price, optional yearly price, upfront price, upfront months, and a user controlled monthly leaving rate slider labeled `Your assumption`. For one time purchase games (`Raji: An Ancient Epic`), monthly price check is hidden and replaced with a `Where players stop` achievement progression chart showing official Steam data, source link, date checked, and PC only scope limits.
6. Instant zero cost static examples (`Raji: An Ancient Epic` and `Khyaal`, de identified public store excerpts) keep working even when live AI free tier rate limits are reached.
7. Pasted reviews are treated strictly as untrusted data (capped at 100 reviews and 30,000 characters, scrubbed of emails/phones/handles, never stored, and isolated from prompt instructions).
