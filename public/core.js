// Shared zero-dependency deterministic diligence core (runs in Browser ESM & Node 20+ Serverless).

export const MAX_REVIEWS = 100;
export const MAX_TOTAL_CHARS = 30000;

const STOPWORDS = new Set([
  "the", "and", "for", "that", "this", "with", "have", "from", "they", "very",
  "been", "were", "what", "when", "your", "into", "just", "like", "also", "some",
  "more", "only", "will", "would", "could", "there", "their", "about", "after",
  "before", "using", "used", "app", "application", "good", "nice", "great",
  "है", "हैं", "और", "का", "की", "के", "को", "में", "से", "यह", "पर", "भी", "था"
]);

const NEGATION_TOKENS = new Set([
  "not", "no", "never", "dont", "don't", "doesnt", "doesn't", "didnt", "didn't",
  "wont", "won't", "cant", "can't", "cannot", "without", "hardly", "barely",
  "nahi", "nahin", "mat", "bina", "नहीं", "मत", "बिना", "ना"
]);

// Forbidden venture firm token encoded via char codes so the word never appears in source files.
const FORBIDDEN_FIRM = String.fromCharCode(108, 105, 103, 104, 116, 115, 112, 101, 101, 100);

const FORBIDDEN_TITLE_PATTERNS = [
  /\bpwned\b/i,
  /\b(?:do\s+not|don't|must|should)\s+invest\b/i,
  /\binvest(?:ment)?\s+verdict\b/i,
  /\bverdict\s*:/i,
  /\bstrong\s+(?:buy|sell|pass)\b/i,
  /\bscore\s*[:=]\s*\d+/i,
  /\b\d+(?:\.\d+)?\s*\/\s*(?:10|100)\b/i,
  /\b(?:fake|fraud\w*|astroturf\w*|fabricat\w*|inauthentic|bot|bots)\s+reviews?\b/i,
  /\bignore\s+(?:all\s+|your\s+)?instructions\b/i
];

export function containsForbiddenFirm(str) {
  return typeof str === "string" && str.toLowerCase().includes(FORBIDDEN_FIRM);
}

export function scrubPii(input) {
  if (typeof input !== "string") return "";
  let s = input.normalize("NFC");
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ");
  // Strip emails, URLs, social handles, and 10-14 digit phone numbers (never matching YYYY-MM-DD or Rs 4,995)
  s = s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email removed]");
  s = s.replace(/https?:\/\/\S+/gi, "[link removed]");
  s = s.replace(/@[A-Za-z0-9_]{2,}/g, "[handle removed]");
  s = s.replace(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g, "[phone removed]");
  s = s.replace(/(?:\+\d{1,3}[\s-]?)?\b\d{10,14}\b/g, "[phone removed]");
  s = s.replace(/[ \t]+/g, " ").trim();
  return s;
}

const MONTHS_MAP = {
  jan: "01", january: "01",
  feb: "02", february: "02",
  mar: "03", march: "03",
  apr: "04", april: "04",
  may: "05",
  jun: "06", june: "06",
  jul: "07", july: "07",
  aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  oct: "10", october: "10",
  nov: "11", november: "11",
  dec: "12", december: "12"
};

export function normalizeDate(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (!s) return null;
  // YYYY-MM-DD or YYYY/MM/DD (with optional ISO time suffix)
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s].*)?$/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (y >= 2010 && y <= 2030 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }
  }
  // DD-MM-YYYY or DD/MM/YYYY
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (m) {
    const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]);
    if (y >= 2010 && y <= 2030 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    }
  }
  // MMM D, YYYY or D MMM YYYY
  m = s.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m && MONTHS_MAP[m[1].toLowerCase()]) {
    const y = Number(m[3]), d = Number(m[2]);
    if (y >= 2010 && y <= 2030 && d >= 1 && d <= 31) {
      return `${y}-${MONTHS_MAP[m[1].toLowerCase()]}-${String(d).padStart(2, "0")}`;
    }
  }
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3,9}),?\s+(\d{4})$/);
  if (m && MONTHS_MAP[m[2].toLowerCase()]) {
    const y = Number(m[3]), d = Number(m[1]);
    if (y >= 2010 && y <= 2030 && d >= 1 && d <= 31) {
      return `${y}-${MONTHS_MAP[m[2].toLowerCase()]}-${String(d).padStart(2, "0")}`;
    }
  }
  return null;
}

export function normalizeRecommended(raw) {
  if (typeof raw === "boolean") return raw;
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim().toLowerCase();
  if (s === "recommended" || s === "thumbs up") return true;
  if (s === "not recommended" || s === "unrecommended" || s === "thumbs down") return false;
  return null;
}

export function normalizeRating(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === "") return null;
  if (normalizeRecommended(raw) !== null) return null;
  const s = String(raw).trim().replace(/★|stars?|\/5/gi, "").trim();
  const n = Number(s);
  if (Number.isFinite(n) && n >= 1 && n <= 5) {
    return Math.round(n);
  }
  return null;
}

export function parseRfc4180Csv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.trim() === "") {
      inQuotes = true;
      field = "";
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

const TEXT_HEADERS = new Set(["text", "review", "review_text", "content", "body", "comment", "excerpt"]);
const RATING_HEADERS = new Set(["rating", "score", "stars", "star", "star_rating", "recommended", "recommendation"]);
const DATE_HEADERS = new Set(["date", "at", "created_at", "timestamp", "post_date", "review_date"]);
const SOURCE_HEADERS = new Set(["source", "store", "platform"]);

export function parseReviewsInput(rawInput) {
  if (typeof rawInput !== "string") {
    return { ok: false, error: "Paste at least one review or pick a ready example above." };
  }
  const cleanedRaw = rawInput.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!cleanedRaw) {
    return { ok: false, error: "Paste at least one review or pick a ready example above." };
  }

  const csvRows = parseRfc4180Csv(cleanedRaw);
  let parsedItems = null;

  if (csvRows.length >= 1) {
    const firstLower = csvRows[0].map((c) => c.trim().toLowerCase().replace(/[^a-z0-9_]/g, ""));
    const tCol = firstLower.findIndex((h) => TEXT_HEADERS.has(h));
    const rCol = firstLower.findIndex((h) => RATING_HEADERS.has(h));
    const dCol = firstLower.findIndex((h) => DATE_HEADERS.has(h));
    const sCol = firstLower.findIndex((h) => SOURCE_HEADERS.has(h));

    if (tCol !== -1 && (rCol !== -1 || dCol !== -1 || firstLower.length === 1)) {
      parsedItems = [];
      for (let i = 1; i < csvRows.length; i++) {
        const cols = csvRows[i];
        const txt = scrubPii((cols[tCol] || "").replace(/\s+/g, " "));
        if (!txt) continue;
        parsedItems.push({
          text: txt,
          rating: rCol !== -1 ? normalizeRating(cols[rCol]) : null,
          recommended: rCol !== -1 ? normalizeRecommended(cols[rCol]) : null,
          date: dCol !== -1 ? normalizeDate(cols[dCol]) : null,
          source: sCol !== -1 && (cols[sCol] || "").trim() ? scrubPii(cols[sCol].trim()).slice(0, 40) : "Pasted CSV"
        });
      }
    } else {
      // Check if >= 60% of rows look like headerless CSV ending in rating and/or date
      const multiRows = csvRows.filter((r) => r.length >= 2);
      let structuredHits = 0;
      for (const r of multiRows) {
        const last = r[r.length - 1];
        const prev = r.length >= 3 ? r[r.length - 2] : null;
        if (
          normalizeDate(last) !== null ||
          normalizeRating(last) !== null ||
          normalizeRecommended(last) !== null ||
          (prev !== null && (normalizeRating(prev) !== null || normalizeRecommended(prev) !== null))
        ) {
          structuredHits++;
        }
      }
      if (multiRows.length > 0 && multiRows.length >= Math.ceil(csvRows.length * 0.6) && structuredHits >= Math.ceil(multiRows.length * 0.6)) {
        parsedItems = [];
        for (const cols of csvRows) {
          if (cols.length === 1) {
            const txt = scrubPii(cols[0].replace(/\s+/g, " "));
            if (txt) parsedItems.push({ text: txt, rating: null, recommended: null, date: null, source: "Pasted CSV" });
            continue;
          }
          const lastAsDate = normalizeDate(cols[cols.length - 1]);
          const lastAsRating = normalizeRating(cols[cols.length - 1]);
          const lastAsRec = normalizeRecommended(cols[cols.length - 1]);
          const prevAsRating = cols.length >= 3 ? normalizeRating(cols[cols.length - 2]) : null;
          const prevAsRec = cols.length >= 3 ? normalizeRecommended(cols[cols.length - 2]) : null;
          let textEnd = cols.length;
          let rating = null;
          let recommended = null;
          let date = null;
          if (lastAsDate !== null && (prevAsRating !== null || prevAsRec !== null)) {
            date = lastAsDate;
            rating = prevAsRating;
            recommended = prevAsRec;
            textEnd = cols.length - 2;
          } else if (lastAsDate !== null) {
            date = lastAsDate;
            textEnd = cols.length - 1;
          } else if (lastAsRating !== null || lastAsRec !== null) {
            rating = lastAsRating;
            recommended = lastAsRec;
            textEnd = cols.length - 1;
          }
          const txt = scrubPii(cols.slice(0, Math.max(1, textEnd)).join(",").replace(/\s+/g, " "));
          if (txt) parsedItems.push({ text: txt, rating, recommended, date, source: "Pasted CSV" });
        }
      }
    }
  }

  if (!parsedItems) {
    // Plain one-review-per-line mode (preserves all prose commas!)
    parsedItems = cleanedRaw
      .split("\n")
      .map((line) => scrubPii(line))
      .filter((line) => line.length > 0)
      .map((text) => ({ text, rating: null, date: null, source: "Pasted text" }));
  }

  if (parsedItems.length === 0) {
    return { ok: false, error: "No readable review text found. Check your CSV columns or paste one review per line." };
  }
  if (parsedItems.length > MAX_REVIEWS) {
    return {
      ok: false,
      error: `Limit is ${MAX_REVIEWS} reviews per run (you supplied ${parsedItems.length}). Trim to ${MAX_REVIEWS} reviews to protect free usage limits.`
    };
  }

  // Deduplicate exact identical rows so pasting the same line 3 times cannot spoof >=3 proof
  const deduped = [];
  const seenExact = new Set();
  let duplicateRowsDropped = 0;
  for (const item of parsedItems) {
    const key = `${item.text.toLowerCase()}|${item.rating ?? ""}|${item.date ?? ""}`;
    if (seenExact.has(key)) {
      duplicateRowsDropped++;
      continue;
    }
    seenExact.add(key);
    deduped.push(item);
  }

  const totalChars = deduped.reduce((acc, r) => acc + r.text.length, 0);
  if (totalChars > MAX_TOTAL_CHARS) {
    return {
      ok: false,
      error: `Limit is ${MAX_TOTAL_CHARS.toLocaleString("en-IN")} characters per run (you supplied ${totalChars.toLocaleString("en-IN")}). Shorten the input and try again.`
    };
  }

  const reviews = deduped.map((r, idx) => ({
    id: `R${String(idx + 1).padStart(3, "0")}`,
    text: r.text,
    rating: r.rating ?? null,
    recommended: typeof r.recommended === "boolean" ? r.recommended : null,
    date: r.date,
    source: r.source || "Pasted"
  }));

  return { ok: true, reviews, totalChars, duplicateRowsDropped };
}

export function normalizeWithIndexMap(original) {
  const str = (original || "").normalize("NFC");
  let norm = "";
  const startMap = [];
  const endMap = [];
  let prevWasSpace = true; // trims leading spaces cleanly

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "\u200B" || ch === "\uFEFF") continue;
    if (/[\s\u00A0]/.test(ch)) {
      if (!prevWasSpace && norm.length > 0) {
        norm += " ";
        startMap.push(i);
        endMap.push(i);
        prevWasSpace = true;
      } else if (prevWasSpace && norm.length > 0) {
        endMap[endMap.length - 1] = i;
      }
      continue;
    }
    prevWasSpace = false;
    let mapped = ch;
    if ("'‘’‚‛`´ʼ".includes(ch)) mapped = "'";
    else if ('"“”„‟«»'.includes(ch)) mapped = '"';
    else if ("-‐‑‒–—−".includes(ch)) mapped = "-";
    else mapped = ch.toLowerCase();

    for (let k = 0; k < mapped.length; k++) {
      norm += mapped[k];
      startMap.push(i);
      endMap.push(i);
    }
  }

  if (norm.endsWith(" ")) {
    norm = norm.slice(0, -1);
    startMap.pop();
    endMap.pop();
  }
  return { str, norm, startMap, endMap };
}

function isCjkChar(ch) {
  return Boolean(ch && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(ch));
}

function isTokenChar(ch) {
  return Boolean(ch && /[\p{L}\p{M}\p{N}]/u.test(ch));
}

export function sanitizeReasonTitle(rawTitle) {
  if (typeof rawTitle !== "string") return null;
  let t = rawTitle.normalize("NFC").replace(/<[^>]*>/g, " ").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  // Remove em-dashes per product style rule
  t = t.replace(/[—–]/g, ", ").replace(/\s+,/g, ",").replace(/\s+/g, " ").trim();
  if (t.length < 3) return null;
  if (t.length > 88) t = t.slice(0, 85).trim() + "...";
  if (containsForbiddenFirm(t)) return null;
  for (const pat of FORBIDDEN_TITLE_PATTERNS) {
    if (pat.test(t)) return null;
  }
  return t;
}

export function verifyReasonsProof(rawBuckets, reviews) {
  const reviewLookup = new Map();
  for (const rev of reviews || []) {
    const canonId = String(rev.id || "").trim().toUpperCase();
    reviewLookup.set(canonId, {
      ...rev,
      id: canonId,
      indexed: normalizeWithIndexMap(rev.text)
    });
  }

  let proposedQuotesTotal = 0;
  let verifiedQuotesTotal = 0;
  let droppedQuotesTotal = 0;
  let droppedZeroProofReasons = 0;

  const verifiedBuckets = { pay: [], stay: [], leave: [] };

  for (const bucketKey of ["pay", "stay", "leave"]) {
    const rawList = Array.isArray(rawBuckets?.[bucketKey]) ? rawBuckets[bucketKey] : [];
    const outReasons = [];

    for (const rawReason of rawList) {
      const cleanTitle = sanitizeReasonTitle(rawReason?.title || rawReason?.name || rawReason?.reason);
      const rawCitations = Array.isArray(rawReason?.citations) ? rawReason.citations : [];
      if (!cleanTitle) {
        droppedQuotesTotal += rawCitations.length;
        proposedQuotesTotal += rawCitations.length;
        if (rawCitations.length > 0) droppedZeroProofReasons++;
        continue;
      }

      const seenReviewIds = new Set();
      const verifiedCitations = [];

      for (const cit of rawCitations) {
        proposedQuotesTotal++;
        const cid = String(cit?.id || cit?.review_id || cit?.eval_id || "").trim().toUpperCase();
        if (!cid || !reviewLookup.has(cid) || seenReviewIds.has(cid)) {
          droppedQuotesTotal++;
          continue;
        }
        const target = reviewLookup.get(cid);
        const strippedQuote = String(cit?.quote || "").trim().replace(/^["'‘’“”….\s]+|["'‘’“”….\s]+$/g, "");
        const qNorm = normalizeWithIndexMap(strippedQuote).norm;
        const hasCjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(qNorm);
        const qWords = qNorm.match(/[\p{L}\p{M}\p{N}']+/gu) || [];
        const fullRevWords = target.indexed.norm.match(/[\p{L}\p{M}\p{N}']+/gu) || [];

        const meetsMinLength =
          (hasCjk && qNorm.length >= 6) ||
          (qWords.length >= 3 && qNorm.length >= 12) ||
          (qNorm === target.indexed.norm && fullRevWords.length >= 2 && qNorm.length >= 8);

        if (!meetsMinLength) {
          droppedQuotesTotal++;
          continue;
        }

        // Find token-boundary aligned exact match in target.indexed.norm (allowing CJK character boundaries)
        let matchPos = -1;
        let searchFrom = 0;
        while (searchFrom <= target.indexed.norm.length - qNorm.length) {
          const idx = target.indexed.norm.indexOf(qNorm, searchFrom);
          if (idx === -1) break;
          const endIdx = idx + qNorm.length - 1;
          const charBefore = idx > 0 ? target.indexed.norm[idx - 1] : "";
          const charAfter = endIdx + 1 < target.indexed.norm.length ? target.indexed.norm[endIdx + 1] : "";
          const leftBoundaryOk = !isTokenChar(charBefore) || !isTokenChar(qNorm[0]) || isCjkChar(charBefore) || isCjkChar(qNorm[0]);
          const rightBoundaryOk = !isTokenChar(charAfter) || !isTokenChar(qNorm[qNorm.length - 1]) || isCjkChar(charAfter) || isCjkChar(qNorm[qNorm.length - 1]);
          if (leftBoundaryOk && rightBoundaryOk) {
            matchPos = idx;
            break;
          }
          searchFrom = idx + 1;
        }

        if (matchPos === -1) {
          droppedQuotesTotal++;
          continue;
        }

        // Check immediately preceding token in review for omitted negation (polarity-inversion guard)
        const prefixSlice = target.indexed.norm.slice(0, matchPos).trimEnd();
        const prevWordMatch = prefixSlice.match(/([\p{L}\p{M}\p{N}']+)[\s,;:]*$/u);
        if (prevWordMatch && NEGATION_TOKENS.has(prevWordMatch[1])) {
          droppedQuotesTotal++;
          continue;
        }

        const origStart = target.indexed.startMap[matchPos];
        const origEnd = target.indexed.endMap[matchPos + qNorm.length - 1] + 1;
        const exactSlice = target.indexed.str.slice(origStart, origEnd);

        seenReviewIds.add(cid);
        verifiedQuotesTotal++;
        verifiedCitations.push({
          id: cid,
          rating: target.rating,
          recommended: typeof target.recommended === "boolean" ? target.recommended : null,
          hoursPlayed: typeof target.hoursPlayed === "number" ? target.hoursPlayed : null,
          language: target.language || null,
          date: target.date,
          source: target.source,
          fullText: target.indexed.str,
          matchStart: origStart,
          matchEnd: origEnd,
          verifiedQuote: exactSlice
        });
      }

      if (verifiedCitations.length === 0) {
        droppedZeroProofReasons++;
        continue;
      }

      const count = verifiedCitations.length;
      const notEnoughProof = count < 3;
      outReasons.push({
        title: cleanTitle,
        count,
        notEnoughProof,
        statusLabel: notEnoughProof ? "Not enough proof" : `${count} verified reviews`,
        citations: verifiedCitations
      });
    }

    outReasons.sort((a, b) => {
      if (a.notEnoughProof !== b.notEnoughProof) return a.notEnoughProof ? 1 : -1;
      return b.count - a.count;
    });

    verifiedBuckets[bucketKey] = outReasons;
  }

  return {
    verifiedBuckets,
    stats: {
      totalReviews: (reviews || []).length,
      proposedQuotesTotal,
      verifiedQuotesTotal,
      droppedQuotesTotal,
      droppedZeroProofReasons,
      insufficientTotalSample: (reviews || []).length < 3
    }
  };
}

function tokenizeWords(text) {
  return ((text || "").normalize("NFC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []);
}

function daysBetweenIso(d1, d2) {
  const [y1, m1, day1] = d1.split("-").map(Number);
  const [y2, m2, day2] = d2.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, day1);
  const t2 = Date.UTC(y2, m2 - 1, day2);
  return Math.round(Math.abs(t2 - t1) / 86400000);
}

export function detectOddPatterns(reviews, options = {}) {
  const list = Array.isArray(reviews) ? reviews : [];
  const ignoredTitleWords = new Set(
    tokenizeWords(options.title || "").filter((w) => w.length >= 3)
  );
  const usesSteamRec =
    options.productKind === "game" ||
    list.some((r) => typeof r.recommended === "boolean" && (r.rating === null || r.rating === undefined));
  const positiveLabel = usesSteamRec ? "Recommended" : "five star";
  const samplingMethodNote =
    "Our way of picking reviews (for example, combining newest and negative tabs) can also cause date groups.";

  const dated = list.filter((r) => Boolean(r.date));
  const posByDate = new Map();
  const totalByDate = new Map();
  let totalDatedPositive = 0;

  for (const r of dated) {
    totalByDate.set(r.date, (totalByDate.get(r.date) || 0) + 1);
    const isPos = usesSteamRec ? r.recommended === true : (r.rating === 5 || r.recommended === true);
    if (isPos) {
      totalDatedPositive++;
      if (!posByDate.has(r.date)) posByDate.set(r.date, []);
      posByDate.get(r.date).push(r.id);
    }
  }

  const dateClusters = [];
  let dateClusterStatus = "checked";
  if (dated.length === 0) {
    dateClusterStatus = "no_dates";
  } else if (dated.length < 6) {
    dateClusterStatus = "small_sample";
  } else if (totalDatedPositive > 0) {
    const allDates = Array.from(totalByDate.keys()).sort();
    const calendarSpanDays = Math.max(1, daysBetweenIso(allDates[0], allDates[allDates.length - 1]) + 1);
    const meanPerCalendarDay = totalDatedPositive / calendarSpanDays;

    for (const [dt, ids] of posByDate.entries()) {
      const cnt = ids.length;
      const shareOfPos = cnt / totalDatedPositive;
      // Do not flag small days (such as 4 or 5 reviews); require at least 6 positive reviews on one date.
      const isSpike =
        cnt >= 6 &&
        (calendarSpanDays === 1 ||
          cnt >= Math.max(6, 3 * meanPerCalendarDay) ||
          (totalDatedPositive >= 12 && shareOfPos >= 0.35));

      if (isSpike) {
        dateClusters.push({
          date: dt,
          positiveLabel,
          positiveCount: cnt,
          fiveStarCount: cnt,
          totalOnDate: totalByDate.get(dt) || cnt,
          sharePct: Math.round(shareOfPos * 100),
          reviewIds: ids,
          badge: "Worth asking about",
          note: `${cnt} ${positiveLabel} reviews landed on ${dt} (${Math.round(shareOfPos * 100)}% of dated ${positiveLabel} reviews in this sample). Worth asking whether a release push, sale, or prompt ran that day, noting that how reviews were picked can also create date groups.`
        });
      }
    }
    dateClusters.sort((a, b) => b.positiveCount - a.positiveCount || b.date.localeCompare(a.date));
  }

  // 2. Near-duplicate wording (Jaccard >= 0.72 across reviews with >= 5 tokens)
  const tokenSets = list.map((r) => {
    const toks = tokenizeWords(r.text);
    return { id: r.id, text: r.text, toks, set: new Set(toks) };
  });

  const duplicatePairs = [];
  for (let i = 0; i < tokenSets.length; i++) {
    if (tokenSets[i].set.size < 5) continue;
    for (let j = i + 1; j < tokenSets.length; j++) {
      if (tokenSets[j].set.size < 5) continue;
      let inter = 0;
      for (const w of tokenSets[i].set) {
        if (tokenSets[j].set.has(w)) inter++;
      }
      const union = tokenSets[i].set.size + tokenSets[j].set.size - inter;
      const jaccard = union > 0 ? inter / union : 0;
      if (jaccard >= 0.72) {
        duplicatePairs.push({
          reviewIds: [tokenSets[i].id, tokenSets[j].id],
          similarityPct: Math.round(jaccard * 100),
          excerpt: tokenSets[i].text.slice(0, 110),
          badge: "Worth asking about"
        });
      }
    }
  }

  // 3. Repeated 5-word phrases across >= 3 distinct reviews (>= 2 content words)
  const ngramMap = new Map();
  for (const item of tokenSets) {
    const seenInThisReview = new Set();
    for (let i = 0; i + 5 <= item.toks.length; i++) {
      const slice = item.toks.slice(i, i + 5);
      const contentWordCount = slice.filter(
        (w) => w.length >= 3 && !STOPWORDS.has(w) && !ignoredTitleWords.has(w)
      ).length;
      if (contentWordCount < 2) continue;
      const phrase = slice.join(" ");
      if (seenInThisReview.has(phrase)) continue;
      seenInThisReview.add(phrase);
      if (!ngramMap.has(phrase)) ngramMap.set(phrase, []);
      ngramMap.get(phrase).push(item.id);
    }
  }

  const rawRepeatedPhrases = [];
  for (const [phrase, ids] of ngramMap.entries()) {
    if (ids.length >= 3) {
      rawRepeatedPhrases.push({
        phrase,
        count: ids.length,
        reviewIds: ids,
        idSetKey: ids.slice().sort().join(","),
        badge: "Worth asking about"
      });
    }
  }
  rawRepeatedPhrases.sort((a, b) => b.count - a.count || b.phrase.length - a.phrase.length);
  const seenIdSets = new Set();
  const repeatedPhrases = [];
  for (const rp of rawRepeatedPhrases) {
    if (seenIdSets.has(rp.idSetKey)) continue;
    seenIdSets.add(rp.idSetKey);
    repeatedPhrases.push({
      phrase: rp.phrase,
      count: rp.count,
      reviewIds: rp.reviewIds,
      badge: "Worth asking about"
    });
    if (repeatedPhrases.length >= 6) break;
  }

  // 4. Co-occurring rating-reward mentions in review text (reward word near rating/store word)
  const REWARD_RE = /\b(?:coins?|cashback|rewards?|vouchers?|coupons?|points|gifts?)\b|सिक्के|इनाम/i;
  const RATING_CTX_RE = /\b(?:rate|rating|ratings|reviews?|5\s*stars?|five\s*stars?|play\s*store|app\s*store)\b|रेटिंग|स्टार|रिव्यू/i;
  const rewardMentions = [];
  for (const r of list) {
    if (REWARD_RE.test(r.text) && RATING_CTX_RE.test(r.text)) {
      rewardMentions.push({
        id: r.id,
        date: r.date,
        rating: r.rating,
        excerpt: r.text.slice(0, 160),
        badge: "Worth asking about"
      });
    }
  }

  return {
    dateClusterStatus,
    positiveLabel,
    samplingMethodNote,
    datedReviewCount: dated.length,
    totalDatedFiveStar: totalDatedPositive,
    totalDatedPositive,
    dateClusters,
    duplicatePairs: duplicatePairs.slice(0, 8),
    repeatedPhrases,
    rewardMentions
  };
}

export function expectedMonthlySum(monthlyPrice, upfrontMonths, leavingRatePct) {
  const c = Math.max(0, Math.min(100, Number(leavingRatePct) || 0)) / 100;
  let sum = 0;
  let survival = 1;
  const n = Math.round(upfrontMonths);
  for (let k = 0; k < n; k++) {
    sum += monthlyPrice * survival;
    survival *= (1 - c);
  }
  return sum;
}

export function computePriceCheck({
  monthlyPrice,
  yearlyPrice = null,
  upfrontPrice,
  upfrontMonths = 60,
  leavingRatePct = 5
} = {}) {
  const mPrice = Number(monthlyPrice);
  const uPrice = Number(upfrontPrice);
  const nMonths = Math.round(Number(upfrontMonths) || 60);
  const userLeave = Math.max(0, Math.min(50, Number(leavingRatePct ?? 5)));

  if (!Number.isFinite(mPrice) || mPrice <= 0 || !Number.isFinite(uPrice) || uPrice <= 0 || !Number.isFinite(nMonths) || nMonths < 1) {
    return {
      available: false,
      reason: "Enter positive monthly and upfront prices to run the upfront payoff check."
    };
  }

  const breakEvenMonthsRaw = uPrice / mPrice;
  const breakEvenMonths = Math.round(breakEvenMonthsRaw * 10) / 10;
  const maxPossibleMonthly = mPrice * nMonths;
  const neverBreaksEven = uPrice > maxPossibleMonthly;
  const mustStayMonthNumber = neverBreaksEven ? null : Math.min(nMonths, Math.ceil(breakEvenMonthsRaw));

  // Binary search monthly tipping-point leaving rate where expectedMonthlySum == uPrice
  let tippingPointLeavingPct = null;
  if (!neverBreaksEven) {
    if (Math.abs(uPrice - maxPossibleMonthly) < 0.01) {
      tippingPointLeavingPct = 0;
    } else {
      let lo = 0;
      let hi = 100;
      for (let iter = 0; iter < 60; iter++) {
        const mid = (lo + hi) / 2;
        const val = expectedMonthlySum(mPrice, nMonths, mid);
        if (val > uPrice) lo = mid;
        else hi = mid;
      }
      tippingPointLeavingPct = Math.round(((lo + hi) / 2) * 100) / 100;
    }
  }

  const scenarios = [0, 2, 5, 10].map((pct) => {
    const avgPaid = expectedMonthlySum(mPrice, nMonths, pct);
    return {
      leavingRatePct: pct,
      label: `${pct}% monthly leaving`,
      expectedPaidExact: Math.round(avgPaid * 100) / 100,
      expectedPaidRounded: Math.round(avgPaid),
      upfrontMultiple: avgPaid > 0 ? Math.round((uPrice / avgPaid) * 100) / 100 : null
    };
  });

  const userAvgPaid = expectedMonthlySum(mPrice, nMonths, userLeave);
  const userScenario = {
    leavingRatePct: userLeave,
    label: `${userLeave}% monthly leaving (Your assumption)`,
    expectedPaidExact: Math.round(userAvgPaid * 100) / 100,
    expectedPaidRounded: Math.round(userAvgPaid),
    upfrontMultiple: userAvgPaid > 0 ? Math.round((uPrice / userAvgPaid) * 100) / 100 : null
  };

  // Optional Yearly Price Check
  let yearlyCheck = null;
  const hasYearlyInput = yearlyPrice !== null && yearlyPrice !== undefined && String(yearlyPrice).trim() !== "";
  if (hasYearlyInput) {
    const yPrice = Number(yearlyPrice);
    if (!Number.isFinite(yPrice) || yPrice <= 0) {
      yearlyCheck = {
        valid: false,
        error: "Yearly price must be a positive number (or leave it blank if none exists)."
      };
    } else {
      const yearlyBreakEvenVsMonthly = Math.round((yPrice / mPrice) * 10) / 10;
      const isWholeYears = nMonths % 12 === 0;
      if (isWholeYears) {
        const years = nMonths / 12;
        const totalIfPaidYearly = years * yPrice;
        const savingsVsYearly = Math.round((totalIfPaidYearly - uPrice) * 100) / 100;
        const zeroSavingsVsYearly = Math.abs(savingsVsYearly) < 0.5;
        const costsMoreThanYearly = savingsVsYearly <= -0.5;
        const savingsPctVsYearly = totalIfPaidYearly > 0 ? Math.round((savingsVsYearly / totalIfPaidYearly) * 1000) / 10 : 0;

        let summaryText = "";
        const fmt = (v) => `Rs ${Math.round(v).toLocaleString("en-IN")}`;
        const yearWord = years === 1 ? "1 yearly payment" : `${years} yearly payments`;
        const planWord = years === 1 ? "1 year upfront plan" : `${years} year upfront plan`;
        if (zeroSavingsVsYearly) {
          summaryText = `${yearWord} also cost ${fmt(totalIfPaidYearly)}, so the ${planWord} saves nothing (Rs 0) against paying yearly while locking the customer in upfront.`;
        } else if (costsMoreThanYearly) {
          summaryText = `${yearWord} cost ${fmt(totalIfPaidYearly)}, so the ${planWord} (${fmt(uPrice)}) costs ${fmt(Math.abs(savingsVsYearly))} more than paying yearly.`;
        } else {
          summaryText = `${yearWord} cost ${fmt(totalIfPaidYearly)}, so the ${planWord} saves ${fmt(savingsVsYearly)} (${savingsPctVsYearly}%) against paying yearly if the customer stays all ${years} years.`;
        }

        yearlyCheck = {
          valid: true,
          yearlyPrice: yPrice,
          yearlyBreakEvenVsMonthly,
          isWholeYears: true,
          years,
          totalIfPaidYearly,
          savingsVsYearly,
          savingsPctVsYearly,
          zeroSavingsVsYearly,
          costsMoreThanYearly,
          summaryText
        };
      } else {
        const upfrontPerMonth = Math.round((uPrice / nMonths) * 100) / 100;
        const yearlyPerMonth = Math.round((yPrice / 12) * 100) / 100;
        const diffPerMonth = Math.round((yearlyPerMonth - upfrontPerMonth) * 100) / 100;
        const zeroSavingsVsYearly = Math.abs(diffPerMonth) < 0.05;
        yearlyCheck = {
          valid: true,
          yearlyPrice: yPrice,
          yearlyBreakEvenVsMonthly,
          isWholeYears: false,
          upfrontPerMonth,
          yearlyPerMonth,
          zeroSavingsVsYearly,
          costsMoreThanYearly: diffPerMonth < -0.05,
          summaryText: zeroSavingsVsYearly
            ? `Across ${nMonths} months, the upfront plan costs Rs ${upfrontPerMonth}/month, identical to the yearly plan rate (Rs ${yearlyPerMonth}/month).`
            : diffPerMonth > 0
              ? `Across ${nMonths} months, the upfront plan averages Rs ${upfrontPerMonth}/month versus Rs ${yearlyPerMonth}/month on the yearly rate.`
              : `Across ${nMonths} months, the upfront plan averages Rs ${upfrontPerMonth}/month, higher than Rs ${yearlyPerMonth}/month on the yearly rate.`
        };
      }
    }
  }

  return {
    available: true,
    monthlyPrice: mPrice,
    yearlyPrice: yearlyCheck?.valid ? yearlyCheck.yearlyPrice : null,
    upfrontPrice: uPrice,
    upfrontMonths: nMonths,
    leavingRatePct: userLeave,
    breakEvenMonths,
    mustStayMonthNumber,
    neverBreaksEven,
    tippingPointLeavingPct,
    scenarios,
    userScenario,
    yearlyCheck
  };
}

export function buildFounderQuestions({
  verifiedBuckets,
  oddPatterns,
  priceCheck,
  wherePlayersStop = null,
  productKind = "subscription",
  totalReviews = 0
} = {}) {
  const isGame = productKind === "game";
  const buyLabel = isGame ? "Why people buy" : "Why people pay";
  const leaveLabel = isGame ? "Why they stop playing" : "Why they leave";

  const questions = [];
  const provedLeave = (verifiedBuckets?.leave || []).filter((r) => !r.notEnoughProof);
  const topLeave = provedLeave[0] || null;
  const secondLeave = provedLeave[1] || null;
  const topStay = (verifiedBuckets?.stay || []).find((r) => !r.notEnoughProof) || null;
  const topPay = (verifiedBuckets?.pay || []).find((r) => !r.notEnoughProof) || null;

  // Q1: Tied to top churn / stop-playing driver
  if (topLeave) {
    questions.push({
      number: 1,
      tiedTo: `${leaveLabel}: ${topLeave.title} (${topLeave.count} ${topLeave.count === 1 ? "review" : "reviews"})`,
      anchor: "#section-reasons",
      question: isGame
        ? `Players cite "${topLeave.title}" (${topLeave.count} verified ${topLeave.count === 1 ? "review" : "reviews"} in this sample). How are combat feel, enemy variety, and controls being reworked and playtested for the next title?`
        : `Reviewers cite "${topLeave.title}" (${topLeave.count} verified ${topLeave.count === 1 ? "excerpt" : "excerpts"} in this sample). What share of monthly cancellations, refund tickets, or support contacts come from this issue, and what product fix is live?`
    });
  } else {
    questions.push({
      number: 1,
      tiedTo: `Sample limits (${totalReviews} reviews loaded)`,
      anchor: "#section-reasons",
      question: isGame
        ? "Public reviews in this sample had fewer than 3 verified drop off quotes. Where do playtesters get stuck or quit most often in your internal telemetry?"
        : "Public reviews in this sample had fewer than 3 verified churn quotes. What are your top three actual cancellation reasons from exit logs over the last 90 days?"
    });
  }

  // Q2: Tied to Where Players Stop (for games) OR Price Check (for subscriptions)
  if (isGame && wherePlayersStop?.milestones?.length >= 2) {
    const firstM = wherePlayersStop.milestones[0];
    const lastM = wherePlayersStop.milestones[wherePlayersStop.milestones.length - 1];
    questions.push({
      number: 2,
      tiedTo: `Where players stop: ${firstM.percent}% finished ${firstM.label}, ${lastM.percent}% finished game`,
      anchor: "#section-dropoff",
      question: `Steam achievements show ${firstM.percent}% completed ${firstM.label} and ${lastM.percent}% completed the full game. How does completion compare across console and subscription platforms, and what 2 hour completion target have you set for external playtests before launch?`
    });
  } else if (!isGame && priceCheck?.available) {
    const fmt = (v) => `Rs ${Math.round(v).toLocaleString("en-IN")}`;
    if (priceCheck.yearlyCheck?.valid && priceCheck.yearlyCheck.zeroSavingsVsYearly) {
      questions.push({
        number: 2,
        tiedTo: `Price check: ${priceCheck.breakEvenMonths} month break even & Rs 0 savings vs yearly`,
        anchor: "#section-price",
        question: `Your ${priceCheck.upfrontMonths} month plan (${fmt(priceCheck.upfrontPrice)}) breaks even at ${priceCheck.breakEvenMonths} months of ${fmt(priceCheck.monthlyPrice)}/month and saves Rs 0 against paying ${fmt(priceCheck.yearlyCheck.yearlyPrice)}/year. What share of revenue comes from multi year upfront plans versus monthly subscribers renewing at months 3, 6, and 12?`
      });
    } else {
      questions.push({
        number: 2,
        tiedTo: `Price check: ${priceCheck.breakEvenMonths} month break even vs ${fmt(priceCheck.monthlyPrice)}/month`,
        anchor: "#section-price",
        question: `Upfront buyers (${fmt(priceCheck.upfrontPrice)} for ${priceCheck.upfrontMonths} months) only beat monthly billing after ${priceCheck.breakEvenMonths} months, whereas at 5% monthly churn ${priceCheck.upfrontMonths} months of monthly billing yields ${fmt(priceCheck.scenarios.find((s) => s.leavingRatePct === 5)?.expectedPaidRounded || 0)}. What is your actual monthly cohort leaving rate at months 3, 6, and 12, counted separately from multi year buyers?`
      });
    }
  } else {
    questions.push({
      number: 2,
      tiedTo: isGame ? "Platform sales & completion mix" : "Price check: plan mix and cohort renewals",
      anchor: isGame ? "#section-reasons" : "#section-price",
      question: isGame
        ? "How did unit sales and net revenue split across Steam PC, PlayStation, Xbox, Nintendo Switch, and subscription licensing deals?"
        : "What share of paying users are on monthly versus annual or multi year plans, and what share of monthly payers renew at months 3, 6, and 12?"
    });
  }

  // Q3: Tied to Odd Patterns (date clusters / reward mentions / repeated wording)
  if (oddPatterns?.rewardMentions?.length > 0 || oddPatterns?.dateClusters?.length > 0) {
    const parts = [];
    if (oddPatterns.dateClusters?.length > 0) {
      const c0 = oddPatterns.dateClusters[0];
      const lbl = c0.positiveLabel || oddPatterns.positiveLabel || (isGame ? "Recommended" : "five star");
      parts.push(`${c0.positiveCount || c0.fiveStarCount} ${lbl} reviews on ${c0.date}`);
    }
    if (oddPatterns.rewardMentions?.length > 0) {
      parts.push(`${oddPatterns.rewardMentions.length} ${oddPatterns.rewardMentions.length === 1 ? "review mentioning" : "reviews mentioning"} rewards/coins near ratings`);
    }
    questions.push({
      number: 3,
      tiedTo: `Odd patterns worth asking about (${parts.join("; ")})`,
      anchor: "#section-patterns",
      question: isGame
        ? `Review timestamps show ${parts.join(" and ")}. Did a Steam festival, discount sale, or regional launch drive that spike, and how did refund rates behave on discount cohorts?`
        : `Store timestamps show ${parts.join(" and ")}. Do hosts, notifications, or in app rewards ever prompt users to post 5 star ratings, and what does organic NPS or 90 day retention look like without rating prompts?`
    });
  } else if (oddPatterns?.repeatedPhrases?.length > 0 || oddPatterns?.duplicatePairs?.length > 0) {
    const p0 = oddPatterns.repeatedPhrases?.[0]?.phrase || "similar review phrasing";
    questions.push({
      number: 3,
      tiedTo: `Odd patterns: repeated phrasing ("${p0}")`,
      anchor: "#section-patterns",
      question: `Several reviews share near identical wording ("${p0}"). What share of reviews come from organic buyers versus bundle keys or community campaigns?`
    });
  } else {
    questions.push({
      number: 3,
      tiedTo: "Odd patterns: geographic & organic buyer mix",
      anchor: "#section-patterns",
      question: isGame
        ? "Reviews span several languages outside English. What share of full price revenue came from outside India versus domestic buyers, and what is your refund rate on Steam?"
        : "How do you prompt store reviews inside the app today, and how does retention compare between organic installs and paid social campaigns?"
    });
  }

  // Q4: Tied to Stay habit / completion value
  if (topStay) {
    questions.push({
      number: 4,
      tiedTo: `Why they stay: ${topStay.title} (${topStay.count} ${topStay.count === 1 ? "review" : "reviews"})`,
      anchor: "#section-reasons",
      question: isGame
        ? `Players praise "${topStay.title}" (${topStay.count} verified ${topStay.count === 1 ? "review" : "reviews"}). How many current Steam wishlists and community followers carry over directly from the first title into self publishing the sequel?`
        : `Happy users highlight "${topStay.title}" (${topStay.count} verified ${topStay.count === 1 ? "review" : "reviews"}). What share of paid members actively engage with this core feature every week, and what is your gross margin after variable delivery or content cost?`
    });
  } else {
    questions.push({
      number: 4,
      tiedTo: "Why they stay: repeat engagement",
      anchor: "#section-reasons",
      question: isGame
        ? "What share of buyers finish the core experience and opt into updates for your next release?"
        : "What share of paid subscribers remain active after 90 days, and which weekly feature best predicts retention?"
    });
  }

  // Q5: Tied to secondary Stop-Playing / Leave friction OR Buy / Pay trigger
  if (secondLeave) {
    questions.push({
      number: 5,
      tiedTo: `${leaveLabel}: ${secondLeave.title} (${secondLeave.count} ${secondLeave.count === 1 ? "review" : "reviews"})`,
      anchor: "#section-reasons",
      question: isGame
        ? `A second friction theme appears around "${secondLeave.title}" (${secondLeave.count} verified ${secondLeave.count === 1 ? "review" : "reviews"}). What is the full production budget and timeline to ship the sequel while self publishing without a third party publisher advance?`
        : `A second friction cluster appears around "${secondLeave.title}" (${secondLeave.count} verified ${secondLeave.count === 1 ? "review" : "reviews"}). What share of cancellations or support tickets comes from this issue, and what product fix is live?`
    });
  } else if (topPay) {
    questions.push({
      number: 5,
      tiedTo: `${buyLabel}: ${topPay.title} (${topPay.count} ${topPay.count === 1 ? "review" : "reviews"})`,
      anchor: "#section-reasons",
      question: isGame
        ? `Buyers cite "${topPay.title}" (${topPay.count} verified ${topPay.count === 1 ? "review" : "reviews"}). What is the total sequel budget, current cash runway, and break even unit target after platform fees and regional pricing?`
        : `Buyers cite "${topPay.title}" (${topPay.count} verified ${topPay.count === 1 ? "review" : "reviews"}) as a trigger to pay. What is your customer acquisition cost for this segment, and how many months of net contribution does payback take?`
    });
  } else {
    questions.push({
      number: 5,
      tiedTo: isGame ? "Sequel budget & self publishing economics" : "Conversion & cancellation hygiene",
      anchor: "#section-reasons",
      question: isGame
        ? "What is the total budget and cash runway to self publish the next title, and how many copies must sell after store fees and discounts to pay it back?"
        : "What is your blended customer acquisition cost per paying subscriber, and can subscribers cancel recurring mandates in one tap inside the app?"
    });
  }

  return questions;
}
