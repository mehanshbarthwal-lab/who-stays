import {
  MAX_TOTAL_CHARS,
  parseReviewsInput,
  detectOddPatterns,
  computePriceCheck,
  buildFounderQuestions
} from "./core.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const SORT_FRAME_COUNT = 144;

const state = {
  mode: "raji", // 'raji' | 'khyaal' | 'paste'
  currentDataset: null,
  exampleCache: {},
  dropoffAnimatedOnce: false,
  dropoffObserver: null,
  priceBarsAnimatedOnce: false,
  priceBarsObserver: null
};

const els = {
  openingScreen: document.getElementById("opening-screen"),
  heroStillImg: document.getElementById("hero-still-img"),
  heroVideo: document.getElementById("hero-video"),
  btnHeroPaste: document.getElementById("btn-hero-paste"),
  btnHeroExample: document.getElementById("btn-hero-example"),
  scrollStory: document.getElementById("scroll-story"),
  sortStillImg: document.getElementById("sort-still-img"),
  sortCanvas: document.getElementById("sort-canvas"),
  storyLabelBuy: document.getElementById("story-label-buy"),
  storyLabelStay: document.getElementById("story-label-stay"),
  storyLabelLeave: document.getElementById("story-label-leave"),
  toolWorkbench: document.getElementById("tool-workbench"),
  btnRaji: document.getElementById("btn-example-raji"),
  btnKhyaal: document.getElementById("btn-example-khyaal"),
  btnOpenPaste: document.getElementById("btn-open-paste"),
  pastePanel: document.getElementById("paste-panel"),
  selectProductKind: document.getElementById("select-product-kind"),
  datasetDesc: document.getElementById("dataset-descriptor"),
  overallRatingNote: document.getElementById("overall-rating-note"),
  howThisWorks: document.getElementById("how-this-works"),
  howModelNote: document.getElementById("how-model-note"),
  selectionNote: document.getElementById("selection-method-note"),
  statusBanner: document.getElementById("status-banner"),
  analyzeForm: document.getElementById("analyze-form"),
  csvFileInput: document.getElementById("csv-file-input"),
  reviewsTextarea: document.getElementById("reviews-textarea"),
  btnRunAnalyze: document.getElementById("btn-run-analyze"),
  btnClearPaste: document.getElementById("btn-clear-paste"),
  charCounter: document.getElementById("char-counter"),
  headingReasons: document.getElementById("heading-reasons"),
  proofAuditPill: document.getElementById("proof-audit-pill"),
  jumpReasons: document.getElementById("jump-count-reasons"),
  jumpPatterns: document.getElementById("jump-count-patterns"),
  jumpLinkDropoff: document.getElementById("jump-link-dropoff"),
  jumpLinkPrice: document.getElementById("jump-link-price"),
  tagPay: document.getElementById("tag-bucket-pay"),
  titlePay: document.getElementById("title-bucket-pay"),
  tagStay: document.getElementById("tag-bucket-stay"),
  titleStay: document.getElementById("title-bucket-stay"),
  tagLeave: document.getElementById("tag-bucket-leave"),
  titleLeave: document.getElementById("title-bucket-leave"),
  bucketLists: {
    pay: document.getElementById("list-bucket-pay"),
    stay: document.getElementById("list-bucket-stay"),
    leave: document.getElementById("list-bucket-leave")
  },
  bucketCounts: {
    pay: document.getElementById("count-bucket-pay"),
    stay: document.getElementById("count-bucket-stay"),
    leave: document.getElementById("count-bucket-leave")
  },
  analysisSplit: document.querySelector(".analysis-split"),
  sectionDropoff: document.getElementById("section-dropoff"),
  dropoffDesc: document.getElementById("dropoff-desc"),
  dropoffChartWrap: document.getElementById("dropoff-chart-wrap"),
  dropoffSourceLine: document.getElementById("dropoff-source-line"),
  dropoffLimitLine: document.getElementById("dropoff-limit-line"),
  sectionPrice: document.getElementById("section-price"),
  inputMonthly: document.getElementById("input-monthly-price"),
  inputYearly: document.getElementById("input-yearly-price"),
  inputUpfront: document.getElementById("input-upfront-price"),
  inputMonths: document.getElementById("input-upfront-months"),
  inputLeaving: document.getElementById("input-leaving-rate"),
  outputLeaving: document.getElementById("output-leaving-rate"),
  priceSummaryCards: document.getElementById("price-summary-cards"),
  yearlyCallout: document.getElementById("yearly-check-callout"),
  priceChartWrap: document.getElementById("price-chart-wrap"),
  patternsContainer: document.getElementById("patterns-container"),
  questionsList: document.getElementById("questions-list")
};

function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isPhoneViewport() {
  return typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches;
}

function clamp(v, lo = 0, hi = 1) {
  return v < lo ? lo : v > hi ? hi : v;
}

/* Critically damped spring playhead from motionsites-motion-engine/references/primitives.js */
function createSpringPlayhead({
  omega = 8.5,
  maxVel = 4.5,
  snapDist = 0.0008,
  snapVel = 0.006,
  initial = 0
} = {}) {
  let value = initial;
  let target = initial;
  let velocity = 0;

  return {
    get value() {
      return value;
    },
    get target() {
      return target;
    },
    setTarget(next, immediate = false) {
      target = clamp(next, 0, 1);
      if (immediate || prefersReducedMotion()) {
        value = target;
        velocity = 0;
      }
    },
    step(dtSec) {
      if (prefersReducedMotion()) {
        const changed = value !== target;
        value = target;
        velocity = 0;
        return changed;
      }
      const dt = Math.min(dtSec, 0.05);
      const d = target - value;
      if (Math.abs(d) < snapDist && Math.abs(velocity) < snapVel) {
        const changed = value !== target;
        value = target;
        velocity = 0;
        return changed;
      }
      const accel = omega * omega * d - 2 * omega * velocity;
      velocity = clamp(velocity + accel * dt, -maxVel, maxVel);
      value = clamp(value + velocity * dt, 0, 1);
      return true;
    }
  };
}

function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function createChevronSvg() {
  const svg = svgEl("svg", {
    class: "chevron-icon",
    viewBox: "0 0 16 16",
    width: "14",
    height: "14",
    "aria-hidden": "true"
  });
  svg.appendChild(
    svgEl("path", {
      d: "M4 6l4 4 4-4",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    })
  );
  return svg;
}

function setTagWithDot(tagNode, dotClass, labelText) {
  clearNode(tagNode);
  const dot = el("span", `signal-dot ${dotClass}`);
  dot.setAttribute("aria-hidden", "true");
  tagNode.appendChild(dot);
  tagNode.appendChild(document.createTextNode(labelText));
}

function showStatus(message, kind = "warn") {
  if (!message) {
    els.statusBanner.hidden = true;
    els.statusBanner.textContent = "";
    return;
  }
  els.statusBanner.textContent = message;
  els.statusBanner.className = kind === "info" ? "status-banner is-info" : "status-banner";
  els.statusBanner.hidden = false;
}

function setActiveTab(mode) {
  state.mode = mode;
  const map = {
    raji: els.btnRaji,
    khyaal: els.btnKhyaal,
    paste: els.btnOpenPaste
  };
  for (const [k, btn] of Object.entries(map)) {
    const active = k === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  }
  els.pastePanel.hidden = mode !== "paste";
}

/* Say "stop playing" ONLY for games; say "leave" (and "buy") for everything else */
function applyBucketWording(productKind) {
  const isGame = productKind === "game";
  els.headingReasons.textContent = isGame
    ? "Why people buy, stay, and stop playing"
    : "Why people buy, stay, and leave";
  setTagWithDot(els.tagPay, "dot-buy", "Buy");
  els.titlePay.textContent = "Why people buy";
  setTagWithDot(els.tagStay, "dot-stay", "Stay");
  els.titleStay.textContent = "Why they stay";
  setTagWithDot(els.tagLeave, "dot-leave", isGame ? "Stop playing" : "Leave");
  els.titleLeave.textContent = isGame ? "Why they stop playing" : "Why they leave";
}

function buildHighlightedQuoteDom(fullText, matchStart, matchEnd) {
  const p = el("p", "quote-body");
  const safeStr = String(fullText || "");
  if (
    Number.isInteger(matchStart) &&
    Number.isInteger(matchEnd) &&
    matchStart >= 0 &&
    matchEnd > matchStart &&
    matchEnd <= safeStr.length
  ) {
    if (matchStart > 0) {
      p.appendChild(document.createTextNode(safeStr.slice(0, matchStart)));
    }
    p.appendChild(el("mark", "", safeStr.slice(matchStart, matchEnd)));
    if (matchEnd < safeStr.length) {
      p.appendChild(document.createTextNode(safeStr.slice(matchEnd)));
    }
  } else {
    p.textContent = safeStr;
  }
  return p;
}

function formatClearReasonsCount(n) {
  return `${n} clear ${n === 1 ? "reason" : "reasons"}`;
}

function formatProofLine(vq, dq) {
  const matchedWord = vq === 1 ? "quote" : "quotes";
  const removedPhrase = dq === 1 ? "1 did not match and was removed." : `${dq} did not match and were removed.`;
  return `${vq} ${matchedWord} matched the original reviews. ${removedPhrase}`;
}

function renderReasonsLedger(verifiedBuckets, stats, productKind) {
  applyBucketWording(productKind);
  let totalVerifiedReasons = 0;

  for (const bucketKey of ["pay", "stay", "leave"]) {
    const container = els.bucketLists[bucketKey];
    const countNode = els.bucketCounts[bucketKey];
    clearNode(container);

    const reasons = Array.isArray(verifiedBuckets?.[bucketKey]) ? verifiedBuckets[bucketKey] : [];
    const strongReasons = reasons.filter((r) => !r.notEnoughProof);
    totalVerifiedReasons += strongReasons.length;
    countNode.textContent = formatClearReasonsCount(strongReasons.length);

    if (reasons.length === 0) {
      const msg = stats?.insufficientTotalSample
        ? `Not enough proof (only ${stats.totalReviews} ${stats.totalReviews === 1 ? "review" : "reviews"} loaded; at least 3 matching reviews are needed for a clear reason).`
        : "Not enough proof (fewer than 3 matching reviews in this sample supported a clear reason here).";
      container.appendChild(el("div", "empty-proof-card", msg));
      continue;
    }

    if (strongReasons.length === 0) {
      container.appendChild(
        el("div", "empty-proof-card", "Not enough proof: every reason below has fewer than 3 matching reviews.")
      );
    }

    for (const reason of reasons) {
      const details = document.createElement("details");
      details.className = reason.notEnoughProof ? "reason-item is-low-proof" : "reason-item";

      const summary = document.createElement("summary");
      summary.className = "reason-summary";

      const topLine = el("div", "reason-top-line");
      topLine.appendChild(el("span", "reason-name", reason.title));

      const badgeText = reason.notEnoughProof
        ? `Not enough proof (${reason.count})`
        : `${reason.count} reviews`;
      const badge = el(
        "span",
        reason.notEnoughProof ? "reason-count-badge mono-num is-insufficient" : "reason-count-badge mono-num",
        badgeText
      );
      topLine.appendChild(badge);
      summary.appendChild(topLine);

      const cueRow = el("div", "reason-cue-row");
      const cits = reason.citations || [];
      const hasSteamRec = cits.some((c) => typeof c.recommended === "boolean");
      let cueLabel = `Show ${reason.count} exact ${reason.count === 1 ? "quote" : "quotes"}`;
      if (hasSteamRec && bucketKey === "leave") {
        const negC = cits.filter((c) => c.recommended === false).length;
        const posC = cits.filter((c) => c.recommended === true).length;
        cueLabel += ` (${negC} Not recommended, ${posC} Recommended)`;
      }
      cueRow.appendChild(el("span", "", cueLabel));
      cueRow.appendChild(createChevronSvg());
      summary.appendChild(cueRow);

      details.appendChild(summary);

      const drawer = el("div", "quotes-drawer");
      for (const cit of reason.citations || []) {
        const card = el("div", "quote-card");
        const meta = el("div", "quote-meta mono-num");
        meta.appendChild(el("span", "quote-id", cit.id));
        if (typeof cit.recommended === "boolean") {
          meta.appendChild(
            el(
              "span",
              cit.recommended ? "quote-rec-pos" : "quote-rec-neg",
              cit.recommended ? "Recommended" : "Not recommended"
            )
          );
        } else if (cit.rating) {
          meta.appendChild(el("span", "", `Rating ${cit.rating}/5`));
        }
        if (typeof cit.hoursPlayed === "number" && cit.hoursPlayed > 0) {
          meta.appendChild(el("span", "", `${cit.hoursPlayed.toFixed(1)} hrs`));
        }
        if (cit.language) {
          meta.appendChild(el("span", "", cit.language));
        }
        if (cit.date) meta.appendChild(el("span", "", cit.date));
        if (cit.source) meta.appendChild(el("span", "", cit.source));
        card.appendChild(meta);
        card.appendChild(buildHighlightedQuoteDom(cit.fullText, cit.matchStart, cit.matchEnd));
        drawer.appendChild(card);
      }

      details.appendChild(drawer);

      // Sweep quote highlights once on first open
      details.addEventListener("toggle", () => {
        if (details.open && !details.dataset.sweptOnce && !prefersReducedMotion()) {
          details.dataset.sweptOnce = "1";
          details.classList.add("is-sweeping-marks");
          window.setTimeout(() => {
            details.classList.remove("is-sweeping-marks");
          }, 560);
        }
      });

      container.appendChild(details);
    }
  }

  els.jumpReasons.textContent = String(totalVerifiedReasons);

  const vq = stats?.verifiedQuotesTotal ?? 0;
  const dq = stats?.droppedQuotesTotal ?? 0;
  els.proofAuditPill.textContent = formatProofLine(vq, dq);
}

function observeChartDrawOnce(sectionNode, wrapNode, flagKey, observerKey) {
  if (state[observerKey]) {
    state[observerKey].disconnect();
    state[observerKey] = null;
  }
  wrapNode.classList.remove("is-drawing-bars");
  if (state[flagKey] || prefersReducedMotion()) return;

  if ("IntersectionObserver" in window) {
    state[observerKey] = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          state[flagKey] = true;
          wrapNode.classList.add("is-drawing-bars");
          if (state[observerKey]) {
            state[observerKey].disconnect();
            state[observerKey] = null;
          }
        }
      },
      { threshold: 0.15 }
    );
    state[observerKey].observe(sectionNode);
  } else {
    state[flagKey] = true;
    wrapNode.classList.add("is-drawing-bars");
  }
}

function renderWherePlayersStop(wherePlayersStop) {
  if (state.dropoffObserver) {
    state.dropoffObserver.disconnect();
    state.dropoffObserver = null;
  }
  els.dropoffChartWrap.classList.remove("is-drawing-bars");
  clearNode(els.dropoffChartWrap);
  clearNode(els.dropoffSourceLine);
  els.dropoffLimitLine.textContent = "";

  if (!wherePlayersStop || !Array.isArray(wherePlayersStop.milestones) || wherePlayersStop.milestones.length === 0) {
    els.sectionDropoff.hidden = true;
    els.jumpLinkDropoff.hidden = true;
    return;
  }

  els.sectionDropoff.hidden = false;
  els.jumpLinkDropoff.hidden = false;
  els.dropoffDesc.textContent = wherePlayersStop.subtitle || "Official Steam global achievement completion rates across chapters.";

  const rows = wherePlayersStop.milestones;
  const rowHeight = 36;
  const chartTop = 10;
  const svgHeight = chartTop + rows.length * rowHeight + 8;
  const barX = 224;
  const maxBarW = 224;

  const svg = svgEl("svg", {
    class: "price-svg",
    viewBox: `0 0 540 ${svgHeight}`,
    role: "img",
    "aria-label": "Share of Steam players completing each game milestone"
  });

  rows.forEach((m, idx) => {
    const y = chartTop + idx * rowHeight;
    const pct = Math.max(0, Math.min(100, Number(m.percent) || 0));
    const w = Math.max(3, Math.round((pct / 100) * maxBarW));
    const isHighlight = Boolean(m.highlight);
    const toneClass = m.tone === "warn" ? "bar-dropoff-warn" : isHighlight ? "bar-assumption" : "bar-neutral";
    const staggerClass = idx > 0 && idx <= 7 ? ` bar-stagger-${idx}` : "";

    const lbl = svgEl("text", {
      x: 4,
      y: y + 18,
      class: isHighlight ? "svg-label-strong" : "svg-label"
    });
    lbl.textContent = m.label;
    svg.appendChild(lbl);

    svg.appendChild(
      svgEl("rect", {
        x: barX,
        y: y + 5,
        width: maxBarW,
        height: 18,
        rx: 4,
        class: "bar-track"
      })
    );

    svg.appendChild(
      svgEl("rect", {
        x: barX,
        y: y + 5,
        width: w,
        height: 18,
        rx: 4,
        class: `${toneClass} bar-draw-once${staggerClass}`
      })
    );

    const valTxt = svgEl("text", {
      x: barX + maxBarW + 10,
      y: y + 18,
      class: "svg-num"
    });
    valTxt.textContent = `${pct.toFixed(1)}%`;
    svg.appendChild(valTxt);
  });

  els.dropoffChartWrap.appendChild(svg);
  observeChartDrawOnce(els.sectionDropoff, els.dropoffChartWrap, "dropoffAnimatedOnce", "dropoffObserver");

  els.dropoffSourceLine.appendChild(
    document.createTextNode(`Source (${wherePlayersStop.dateChecked || "22 Dec 2026"}): `)
  );
  const a = el("a", "", wherePlayersStop.sourceUrl);
  a.href = wherePlayersStop.sourceUrl;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  els.dropoffSourceLine.appendChild(a);

  els.dropoffLimitLine.textContent = wherePlayersStop.limitNote || "Limit: Steam PC players only; does not include consoles.";
}

function renderOddPatterns(oddPatterns, productKind) {
  clearNode(els.patternsContainer);
  if (!oddPatterns) {
    els.jumpPatterns.textContent = "0";
    return;
  }
  const posWord = oddPatterns.positiveLabel || (productKind === "game" ? "Recommended" : "five star");
  let totalFlags = 0;

  if (oddPatterns.dateClusterStatus === "no_dates") {
    const card = el("div", "pattern-card");
    card.appendChild(el("p", "pattern-body", "Date cluster check skipped because these reviews have no dates attached."));
    els.patternsContainer.appendChild(card);
  } else if (oddPatterns.dateClusterStatus === "small_sample") {
    const card = el("div", "pattern-card");
    card.appendChild(
      el("p", "pattern-body", `Only ${oddPatterns.datedReviewCount} dated reviews in sample; at least 6 dated reviews are needed to check daily clusters.`)
    );
    els.patternsContainer.appendChild(card);
  } else if (oddPatterns.dateClusters?.length > 0) {
    for (const cl of oddPatterns.dateClusters) {
      totalFlags++;
      const cnt = cl.positiveCount ?? cl.fiveStarCount;
      const lbl = cl.positiveLabel || posWord;
      const card = el("div", "pattern-card");
      const head = el("div", "pattern-head");
      head.appendChild(el("span", "pattern-title mono-num", `${cl.date} · ${cnt} ${lbl} reviews`));
      head.appendChild(el("span", "worth-badge", "Worth asking about"));
      card.appendChild(head);
      card.appendChild(
        el(
          "p",
          "pattern-body",
          `${cnt} ${lbl} reviews landed on ${cl.date} (${cl.sharePct}% of dated ${lbl} reviews in this sample). Worth asking whether a discount sale, event prompt, or campaign ran that day, noting that how reviews were picked can also cause date groups. Reviews: ${cl.reviewIds.slice(0, 8).join(", ")}${cl.reviewIds.length > 8 ? "…" : ""}`
        )
      );
      els.patternsContainer.appendChild(card);
    }
  }

  for (const rm of oddPatterns.rewardMentions || []) {
    totalFlags++;
    const card = el("div", "pattern-card");
    const head = el("div", "pattern-head");
    head.appendChild(el("span", "pattern-title", `Rating reward or coin mention (${rm.id})`));
    head.appendChild(el("span", "worth-badge", "Worth asking about"));
    card.appendChild(head);
    card.appendChild(el("p", "pattern-body", `Reviewer text (${rm.date || "undated"}): "${rm.excerpt}"`));
    els.patternsContainer.appendChild(card);
  }

  for (const rp of oddPatterns.repeatedPhrases || []) {
    totalFlags++;
    const card = el("div", "pattern-card");
    const head = el("div", "pattern-head");
    head.appendChild(el("span", "pattern-title", `Repeated 5 word phrase (${rp.count} reviews)`));
    head.appendChild(el("span", "worth-badge", "Worth asking about"));
    card.appendChild(head);
    card.appendChild(el("p", "pattern-body", `"${rp.phrase}" appears across ${rp.reviewIds.join(", ")}.`));
    els.patternsContainer.appendChild(card);
  }

  for (const dp of oddPatterns.duplicatePairs || []) {
    totalFlags++;
    const card = el("div", "pattern-card");
    const head = el("div", "pattern-head");
    head.appendChild(el("span", "pattern-title", `Near identical wording (${dp.reviewIds.join(" & ")}, ${dp.similarityPct}% overlap)`));
    head.appendChild(el("span", "worth-badge", "Worth asking about"));
    card.appendChild(head);
    card.appendChild(el("p", "pattern-body", `"${dp.excerpt}…"`));
    els.patternsContainer.appendChild(card);
  }

  if (totalFlags === 0 && oddPatterns.dateClusterStatus === "checked") {
    const card = el("div", "pattern-card");
    card.appendChild(
      el(
        "p",
        "pattern-body",
        `No single day spikes (6+ ${posWord} reviews), repeated 5 word phrases, or rating reward mentions detected across ${oddPatterns.datedReviewCount} dated reviews. Note: how reviews were picked can also cause smaller date groups.`
      )
    );
    els.patternsContainer.appendChild(card);
  }

  els.jumpPatterns.textContent = String(totalFlags);
}

function formatInr(n) {
  return `Rs\u00A0${Math.round(n).toLocaleString("en-IN")}`;
}

function renderPriceSvgChart(priceCheck) {
  clearNode(els.priceChartWrap);
  if (!priceCheck?.available) return;

  const rows = [
    {
      label: `Upfront (${priceCheck.upfrontMonths} mo)`,
      val: priceCheck.upfrontPrice,
      barClass: "bar-upfront",
      strong: true
    },
    {
      label: "2% leaving / mo",
      val: priceCheck.scenarios.find((s) => s.leavingRatePct === 2)?.expectedPaidRounded || 0,
      barClass: "bar-neutral",
      strong: false
    },
    {
      label: "5% leaving / mo",
      val: priceCheck.scenarios.find((s) => s.leavingRatePct === 5)?.expectedPaidRounded || 0,
      barClass: "bar-neutral",
      strong: false
    },
    {
      label: "10% leaving / mo",
      val: priceCheck.scenarios.find((s) => s.leavingRatePct === 10)?.expectedPaidRounded || 0,
      barClass: "bar-neutral",
      strong: false
    },
    {
      label: `Your assumption (${priceCheck.leavingRatePct}%)`,
      val: priceCheck.userScenario.expectedPaidRounded,
      barClass: "bar-assumption",
      strong: true
    }
  ];

  const maxVal = Math.max(1, ...rows.map((r) => r.val), priceCheck.monthlyPrice * priceCheck.upfrontMonths);
  const rowHeight = 34;
  const chartTop = 10;
  const svgHeight = chartTop + rows.length * rowHeight + 8;
  const barX = 166;
  const maxBarW = 270;

  const svg = svgEl("svg", {
    class: "price-svg",
    viewBox: `0 0 540 ${svgHeight}`,
    role: "img",
    "aria-label": "Expected rupees paid over plan duration at different monthly leaving rates"
  });

  rows.forEach((r, idx) => {
    const y = chartTop + idx * rowHeight;
    const w = Math.max(3, Math.round((r.val / maxVal) * maxBarW));
    const staggerClass = idx > 0 && idx <= 5 ? ` bar-stagger-${idx}` : "";

    const lbl = svgEl("text", {
      x: 4,
      y: y + 17,
      class: r.strong ? "svg-label-strong" : "svg-label"
    });
    lbl.textContent = r.label;
    svg.appendChild(lbl);

    svg.appendChild(
      svgEl("rect", {
        x: barX,
        y: y + 4,
        width: maxBarW,
        height: 18,
        rx: 4,
        class: "bar-track"
      })
    );

    svg.appendChild(
      svgEl("rect", {
        x: barX,
        y: y + 4,
        width: w,
        height: 18,
        rx: 4,
        class: `${r.barClass} bar-draw-once${staggerClass}`
      })
    );

    const valTxt = svgEl("text", {
      x: barX + maxBarW + 10,
      y: y + 17,
      class: "svg-num"
    });
    valTxt.textContent = formatInr(r.val);
    svg.appendChild(valTxt);
  });

  els.priceChartWrap.appendChild(svg);
  observeChartDrawOnce(els.sectionPrice, els.priceChartWrap, "priceBarsAnimatedOnce", "priceBarsObserver");
}

function renderPriceCheckSection(priceCheck, hidePriceCheck) {
  clearNode(els.priceSummaryCards);
  els.yearlyCallout.hidden = true;
  clearNode(els.priceChartWrap);

  if (hidePriceCheck) {
    els.sectionPrice.hidden = true;
    els.jumpLinkPrice.hidden = true;
    return;
  }

  els.sectionPrice.hidden = false;
  els.jumpLinkPrice.hidden = false;

  if (!priceCheck?.available) {
    const note = el("div", "empty-proof-card", priceCheck?.reason || "Enter monthly and upfront prices above.");
    els.priceSummaryCards.appendChild(note);
    return;
  }

  const t1 = el("div", "kpi-tile");
  t1.appendChild(el("span", "kpi-label", "Break even stay vs monthly"));
  t1.appendChild(
    el(
      "span",
      "kpi-value mono-num",
      priceCheck.neverBreaksEven ? "Never breaks even" : `${priceCheck.breakEvenMonths} months`
    )
  );
  t1.appendChild(
    el(
      "span",
      "kpi-sub",
      priceCheck.neverBreaksEven
        ? `Exceeds ${priceCheck.upfrontMonths} monthly payments even at 0% leaving`
        : `Must stay into month ${priceCheck.mustStayMonthNumber} of ${priceCheck.upfrontMonths}`
    )
  );
  els.priceSummaryCards.appendChild(t1);

  const t2 = el("div", "kpi-tile");
  t2.appendChild(el("span", "kpi-label", `Avg paid on monthly (${priceCheck.leavingRatePct}% leaving)`));
  t2.appendChild(el("span", "kpi-value mono-num", formatInr(priceCheck.userScenario.expectedPaidRounded)));
  const mult = priceCheck.userScenario.upfrontMultiple;
  t2.appendChild(
    el(
      "span",
      "kpi-sub",
      mult ? `Upfront collects ${mult}x as much under your assumption` : "Your assumption over plan window"
    )
  );
  els.priceSummaryCards.appendChild(t2);

  const s2 = priceCheck.scenarios.find((s) => s.leavingRatePct === 2)?.expectedPaidRounded || 0;
  const s5 = priceCheck.scenarios.find((s) => s.leavingRatePct === 5)?.expectedPaidRounded || 0;
  const s10 = priceCheck.scenarios.find((s) => s.leavingRatePct === 10)?.expectedPaidRounded || 0;
  const t3 = el("div", "kpi-tile");
  t3.appendChild(el("span", "kpi-label", "Monthly sum at 2% / 5% / 10% leaving"));
  t3.appendChild(el("span", "kpi-value mono-num", `${formatInr(s2)} / ${formatInr(s5)} / ${formatInr(s10)}`));
  t3.appendChild(
    el(
      "span",
      "kpi-sub",
      priceCheck.tippingPointLeavingPct !== null
        ? `Monthly beats upfront only if < ${priceCheck.tippingPointLeavingPct}% leave/month`
        : "Upfront exceeds maximum monthly sum"
    )
  );
  els.priceSummaryCards.appendChild(t3);

  if (priceCheck.yearlyCheck) {
    if (!priceCheck.yearlyCheck.valid) {
      els.yearlyCallout.className = "yearly-callout";
      els.yearlyCallout.textContent = priceCheck.yearlyCheck.error;
      els.yearlyCallout.hidden = false;
    } else {
      const yc = priceCheck.yearlyCheck;
      const isGoodDiscount = !yc.zeroSavingsVsYearly && !yc.costsMoreThanYearly;
      els.yearlyCallout.className = isGoodDiscount ? "yearly-callout is-positive" : "yearly-callout";
      els.yearlyCallout.textContent = `Yearly comparison (${formatInr(yc.yearlyPrice)}/year, breaks even at ${yc.yearlyBreakEvenVsMonthly} months vs monthly): ${yc.summaryText}`;
      els.yearlyCallout.hidden = false;
    }
  }

  renderPriceSvgChart(priceCheck);
}

function renderFounderQuestions(questions) {
  clearNode(els.questionsList);
  for (const q of questions || []) {
    const li = el("li", "question-item");
    const top = el("div", "question-top");
    top.appendChild(el("span", "q-num mono-num", `Q${q.number}`));
    const link = el("a", "q-source-link", q.tiedTo);
    link.href = q.anchor || "#section-reasons";
    top.appendChild(link);
    li.appendChild(top);
    li.appendChild(el("p", "q-text", q.question));
    els.questionsList.appendChild(li);
  }
}

function readCurrentPriceInputs() {
  return {
    monthlyPrice: els.inputMonthly.value,
    yearlyPrice: els.inputYearly.value,
    upfrontPrice: els.inputUpfront.value,
    upfrontMonths: els.inputMonths.value,
    leavingRatePct: els.inputLeaving.value
  };
}

function syncPresetChips(rateVal) {
  const num = Number(rateVal);
  document.querySelectorAll(".chip-btn").forEach((btn) => {
    const bRate = Number(btn.getAttribute("data-rate"));
    btn.classList.toggle("is-selected", Math.abs(bRate - num) < 0.01);
  });
}

function updateSplitGridMode() {
  const visiblePanels = [!els.sectionDropoff.hidden, !els.sectionPrice.hidden, true].filter(Boolean).length;
  els.analysisSplit.classList.toggle("is-single-col", visiblePanels === 1);
}

function recalculateLivePriceAndQuestions() {
  const ds = state.currentDataset;
  const productKind = ds?.meta?.productKind || "subscription";
  const hidePriceCheck = Boolean(ds?.meta?.hidePriceCheck) || productKind === "game";

  const rate = Number(els.inputLeaving.value || 0).toFixed(1);
  els.outputLeaving.textContent = `${rate}% / month`;
  els.inputLeaving.setAttribute("aria-valuetext", `${rate} percent leaving per month, your assumption`);
  syncPresetChips(rate);

  const pc = hidePriceCheck
    ? { available: false, reason: "Hidden for one time purchase games." }
    : computePriceCheck(readCurrentPriceInputs());
  renderPriceCheckSection(pc, hidePriceCheck);
  updateSplitGridMode();

  if (ds) {
    ds.priceCheck = pc;
    const qs = buildFounderQuestions({
      verifiedBuckets: ds.verifiedBuckets,
      oddPatterns: ds.oddPatterns,
      priceCheck: pc,
      wherePlayersStop: ds.wherePlayersStop || null,
      productKind,
      totalReviews: ds.reviews?.length || 0
    });
    renderFounderQuestions(qs);
  }
}

function updateHowThisWorks(dataset) {
  const modelSource = dataset.providerUsed
    ? `AI model and quote check: ${dataset.providerUsed}. Every proposed quote is matched character for character against the original review text in code; non matching quotes are removed.`
    : "Quote check: Every proposed quote is matched character for character against the original review text in code; non matching quotes are removed.";
  els.howModelNote.textContent = modelSource;

  if (dataset.meta?.selectionMethod) {
    els.selectionNote.textContent = dataset.meta.selectionMethod;
    els.selectionNote.hidden = false;
  } else {
    els.selectionNote.textContent = "Review source: Pasted directly in this browser session and never stored on the server.";
    els.selectionNote.hidden = false;
  }
}

function applyDatasetToView(dataset) {
  state.currentDataset = dataset;
  const productKind = dataset.meta?.productKind || "subscription";
  els.datasetDesc.textContent = dataset.meta?.descriptor || `${dataset.reviews?.length || 0} public reviews loaded`;

  clearNode(els.overallRatingNote);
  if (dataset.meta?.samplingCaveatText) {
    els.overallRatingNote.appendChild(document.createTextNode(`${dataset.meta.samplingCaveatText} `));
    if (dataset.meta.overallRatingUrl) {
      const a = el("a", "", dataset.meta.overallRatingLinkText || dataset.meta.overallRatingUrl);
      a.href = dataset.meta.overallRatingUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      els.overallRatingNote.appendChild(a);
    }
    els.overallRatingNote.hidden = false;
  } else {
    els.overallRatingNote.hidden = true;
  }

  updateHowThisWorks(dataset);

  if (dataset.defaultPricing && !dataset.meta?.hidePriceCheck) {
    els.inputMonthly.value = dataset.defaultPricing.monthlyPrice ?? "";
    els.inputYearly.value = dataset.defaultPricing.yearlyPrice ?? "";
    els.inputUpfront.value = dataset.defaultPricing.upfrontPrice ?? "";
    els.inputMonths.value = dataset.defaultPricing.upfrontMonths ?? 60;
    if (dataset.defaultPricing.leavingRatePct !== undefined) {
      els.inputLeaving.value = dataset.defaultPricing.leavingRatePct;
    }
  }

  renderReasonsLedger(dataset.verifiedBuckets, dataset.stats, productKind);
  renderWherePlayersStop(dataset.wherePlayersStop || null);
  renderOddPatterns(dataset.oddPatterns, productKind);
  recalculateLivePriceAndQuestions();
}

async function loadReadyExample(slug, { syncUrl = true } = {}) {
  setActiveTab(slug);
  showStatus("");
  try {
    if (!state.exampleCache[slug]) {
      els.datasetDesc.textContent = `Loading ${slug} example…`;
      const resp = await fetch(`/examples/${slug}.json`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.exampleCache[slug] = await resp.json();
    }
    if (syncUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("example", slug);
      window.history.replaceState({}, "", url);
    }
    applyDatasetToView(state.exampleCache[slug]);
  } catch {
    showStatus("Could not load example dataset file. Refresh the page and try again.");
  }
}

async function handleLiveAnalyze(event) {
  event.preventDefault();
  showStatus("");

  const parsed = parseReviewsInput(els.reviewsTextarea.value);
  if (!parsed.ok) {
    showStatus(parsed.error);
    els.reviewsTextarea.focus();
    return;
  }

  const productKind = els.selectProductKind.value === "game" ? "game" : "subscription";
  const hidePriceCheck = productKind === "game";
  const localPatterns = detectOddPatterns(parsed.reviews, { productKind });
  const localPrice = hidePriceCheck
    ? { available: false, reason: "Hidden for one time purchase games." }
    : computePriceCheck(readCurrentPriceInputs());

  els.btnRunAnalyze.disabled = true;
  els.btnRunAnalyze.textContent = "Sorting & checking quotes…";

  try {
    const resp = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productKind,
        reviews: parsed.reviews,
        pricing: readCurrentPriceInputs()
      })
    });

    const rawText = await resp.text();
    let payload = null;
    try {
      payload = JSON.parse(rawText);
    } catch {
      payload = { ok: false, error: `Server returned status ${resp.status}.` };
    }

    if (!resp.ok || !payload?.ok) {
      applyDatasetToView({
        meta: {
          productKind,
          hidePriceCheck,
          descriptor: `Pasted sample · ${parsed.reviews.length} de identified ${parsed.reviews.length === 1 ? "review" : "reviews"} (code checks active)`
        },
        providerUsed: "Code checks only (live AI unavailable)",
        reviews: parsed.reviews,
        verifiedBuckets: { pay: [], stay: [], leave: [] },
        stats: {
          totalReviews: parsed.reviews.length,
          proposedQuotesTotal: 0,
          verifiedQuotesTotal: 0,
          droppedQuotesTotal: 0,
          insufficientTotalSample: parsed.reviews.length < 3
        },
        oddPatterns: localPatterns,
        priceCheck: localPrice
      });
      showStatus(
        payload?.error || "Live AI sorting is unavailable right now. Odd patterns and Price check ran locally below, and ready examples remain open."
      );
      return;
    }

    const dupNote = parsed.duplicateRowsDropped > 0 ? ` (${parsed.duplicateRowsDropped} duplicate rows skipped)` : "";
    applyDatasetToView({
      meta: {
        productKind,
        hidePriceCheck,
        descriptor: `Custom paste · ${payload.reviews.length} de identified ${payload.reviews.length === 1 ? "review" : "reviews"}${dupNote}`
      },
      providerUsed: payload.providerUsed,
      reviews: payload.reviews,
      verifiedBuckets: payload.verifiedBuckets,
      stats: payload.stats,
      oddPatterns: payload.oddPatterns,
      priceCheck: localPrice
    });
    showStatus(formatProofLine(payload.stats.verifiedQuotesTotal, payload.stats.droppedQuotesTotal), "info");
  } catch {
    applyDatasetToView({
      meta: {
        productKind,
        hidePriceCheck,
        descriptor: `Pasted sample · ${parsed.reviews.length} reviews (offline code checks)`
      },
      providerUsed: "Offline deterministic checks",
      reviews: parsed.reviews,
      verifiedBuckets: { pay: [], stay: [], leave: [] },
      stats: {
        totalReviews: parsed.reviews.length,
        proposedQuotesTotal: 0,
        verifiedQuotesTotal: 0,
        droppedQuotesTotal: 0,
        insufficientTotalSample: parsed.reviews.length < 3
      },
      oddPatterns: localPatterns,
      priceCheck: localPrice
    });
    showStatus("Network request failed. Odd patterns and Price check ran locally below; ready examples remain available.");
  } finally {
    els.btnRunAnalyze.disabled = false;
    els.btnRunAnalyze.textContent = "Sort & check quotes";
  }
}

function updateCharCounter() {
  const len = els.reviewsTextarea.value.length;
  els.charCounter.textContent = `${len.toLocaleString("en-IN")} / ${MAX_TOTAL_CHARS.toLocaleString("en-IN")} chars`;
}

function jumpToTool({ instant = false } = {}) {
  if (!els.toolWorkbench) return;
  const behavior = instant || prefersReducedMotion() ? "auto" : "smooth";
  els.toolWorkbench.scrollIntoView({ behavior, block: "start" });
}

function openPasteDrawer({ scrollToTool = false } = {}) {
  const comingFromExample = state.mode !== "paste";
  setActiveTab("paste");
  if (comingFromExample) {
    els.overallRatingNote.hidden = true;
    const url = new URL(window.location.href);
    if (url.searchParams.has("example")) {
      url.searchParams.delete("example");
      window.history.replaceState({}, "", url);
    }
    if (state.currentDataset?.meta?.slug) {
      els.inputMonthly.value = "";
      els.inputYearly.value = "";
      els.inputUpfront.value = "";
      els.inputMonths.value = "12";
    }
  }
  if (scrollToTool) {
    jumpToTool({ instant: false });
  }
  els.reviewsTextarea.focus({ preventScroll: scrollToTool });
}

els.btnRaji.addEventListener("click", () => loadReadyExample("raji", { syncUrl: true }));
els.btnKhyaal.addEventListener("click", () => loadReadyExample("khyaal", { syncUrl: true }));
els.btnOpenPaste.addEventListener("click", () => openPasteDrawer({ scrollToTool: false }));

if (els.btnHeroPaste) {
  els.btnHeroPaste.addEventListener("click", () => openPasteDrawer({ scrollToTool: true }));
}

if (els.btnHeroExample) {
  els.btnHeroExample.addEventListener("click", async () => {
    if (state.mode === "paste") {
      await loadReadyExample("raji", { syncUrl: true });
    }
    jumpToTool({ instant: false });
  });
}

els.selectProductKind.addEventListener("change", () => {
  if (state.mode === "paste") {
    const isGame = els.selectProductKind.value === "game";
    applyBucketWording(isGame ? "game" : "subscription");
    if (state.currentDataset && !state.currentDataset.meta?.slug) {
      state.currentDataset.meta.productKind = isGame ? "game" : "subscription";
      state.currentDataset.meta.hidePriceCheck = isGame;
      recalculateLivePriceAndQuestions();
    }
  }
});

els.reviewsTextarea.addEventListener("input", updateCharCounter);
els.btnClearPaste.addEventListener("click", () => {
  els.reviewsTextarea.value = "";
  els.csvFileInput.value = "";
  updateCharCounter();
  showStatus("");
  els.reviewsTextarea.focus();
});

els.csvFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 256 * 1024) {
    showStatus("CSV file is too large (max 256 KB / 100 reviews). Trim the file and load again.");
    return;
  }
  const text = await file.text();
  els.reviewsTextarea.value = text;
  updateCharCounter();
  showStatus(`Loaded ${file.name}. Press "Sort & check quotes" to run.`, "info");
});

els.analyzeForm.addEventListener("submit", handleLiveAnalyze);

[els.inputMonthly, els.inputYearly, els.inputUpfront, els.inputMonths, els.inputLeaving].forEach((inp) => {
  inp.addEventListener("input", recalculateLivePriceAndQuestions);
});

document.querySelectorAll(".chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    els.inputLeaving.value = btn.getAttribute("data-rate") || "5";
    recalculateLivePriceAndQuestions();
  });
});

/* ============================================================================
 * Step 2 of Motion Order: Opening Hero Video (Silent, Rests on End, Then Replays; Pause Button)
 * ========================================================================== */
function initOpeningHeroVideo() {
  const video = els.heroVideo;
  const still = els.heroStillImg;
  const motionBtn = document.getElementById("btn-hero-motion");
  if (!video || !still || !motionBtn || typeof window.matchMedia !== "function") return;

  const stillMq = window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)");
  const HOLD_MS = 2500;
  const FADE_MS = 600;
  let userPaused = false;
  let inView = true;
  let replayTimer = 0;

  const canRun = () => !stillMq.matches && !userPaused && inView && !document.hidden;

  function clearReplay() {
    window.clearTimeout(replayTimer);
    replayTimer = 0;
    video.classList.remove("is-resetting");
  }

  // Hold the last frame, fade to the first picture, then play again
  function queueReplay() {
    clearReplay();
    replayTimer = window.setTimeout(() => {
      video.classList.add("is-resetting");
      replayTimer = window.setTimeout(() => {
        video.currentTime = 0;
        clearReplay();
        sync();
      }, FADE_MS);
    }, HOLD_MS);
  }

  function sync() {
    motionBtn.hidden = stillMq.matches;
    if (stillMq.matches) {
      clearReplay();
      video.pause();
      still.setAttribute("src", "/media/hero-end.webp");
      return;
    }
    if (!canRun()) {
      clearReplay();
      video.pause();
      return;
    }
    if (!video.getAttribute("src")) {
      still.setAttribute("src", "/media/hero-start.webp");
      video.setAttribute("src", video.dataset.src);
    }
    if (video.ended) {
      if (!replayTimer) queueReplay();
      return;
    }
    // If the browser blocks autoplay, the next click or key press starts it
    video.play().catch((err) => {
      if (err.name !== "NotAllowedError") return;
      window.addEventListener("pointerdown", sync, { once: true });
      window.addEventListener("keydown", sync, { once: true });
    });
  }

  video.addEventListener("ended", sync);
  document.addEventListener("visibilitychange", sync);
  stillMq.addEventListener("change", sync);
  motionBtn.addEventListener("click", () => {
    userPaused = !userPaused;
    motionBtn.textContent = userPaused ? "Play motion" : "Pause motion";
    sync();
  });
  new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(els.openingScreen);
}

/* Top tabs: mark the section now on screen */
function initTopTabs() {
  document.getElementById("jump-paste").addEventListener("click", () => openPasteDrawer({ scrollToTool: true }));
  const tabs = Array.from(document.querySelectorAll(".section-jumps a"));
  const bar = tabs[0].parentElement;
  const targets = tabs.map((t) => document.querySelector(t.getAttribute("href")));
  let current = null;
  let queued = false;
  let clicked = null;
  tabs.forEach((t) => t.addEventListener("click", () => {
    clicked = t;
    window.requestAnimationFrame(mark);
  }));
  function mark() {
    queued = false;
    let active = null;
    let top = -Infinity;
    targets.forEach((el, i) => {
      if (tabs[i].hidden || el.hidden) return;
      const y = el.getBoundingClientRect().top;
      // Sections side by side share a top: keep the clicked one, else the first
      if (y <= 140 && (y > top + 2 || (Math.abs(y - top) <= 2 && tabs[i] === clicked))) {
        top = y;
        active = tabs[i];
      }
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = tabs[tabs.length - 1];
    if (active === current) return;
    if (current) current.removeAttribute("aria-current");
    current = active;
    if (!active) return;
    active.setAttribute("aria-current", "true");
    bar.scrollTo({ left: active.offsetLeft - bar.offsetLeft - 24 });
  }
  window.addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(mark);
    }
  }, { passive: true });
  mark();
}

/* ============================================================================
 * Step 3 of Motion Order: Pinned Canvas Scroll Story (sort.mp4 0.5s..6.5s)
 * Loaded lazily only when scrolled near; skipped on phones & reduced motion.
 * ========================================================================== */
function initPinnedScrollStory() {
  const section = els.scrollStory;
  const canvas = els.sortCanvas;
  if (!section || !canvas || typeof window.matchMedia !== "function") return;

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const phoneMq = window.matchMedia("(max-width: 767px)");
  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frames = new Array(SORT_FRAME_COUNT).fill(null);
  const spring = createSpringPlayhead({
    omega: 8.5,
    maxVel: 4.5,
    snapDist: 0.0008,
    snapVel: 0.006,
    initial: 0
  });

  let loadingStarted = false;
  let lazyObserver = null;
  let rafId = 0;
  let lastTick = 0;
  let drawnIndex = -1;

  function shouldDisablePinnedStory() {
    return phoneMq.matches || reducedMq.matches;
  }

  function frameUrl(idx) {
    return `/media/sort-seq/f${String(idx + 1).padStart(3, "0")}.webp`;
  }

  function findNearestLoadedFrame(targetIdx) {
    if (frames[targetIdx]) return targetIdx;
    for (let d = 1; d < SORT_FRAME_COUNT; d++) {
      const lo = targetIdx - d;
      const hi = targetIdx + d;
      if (lo >= 0 && frames[lo]) return lo;
      if (hi < SORT_FRAME_COUNT && frames[hi]) return hi;
    }
    return -1;
  }

  function syncLabels(progress) {
    if (!section.classList.contains("is-interactive")) return;
    if (els.storyLabelBuy) els.storyLabelBuy.classList.toggle("is-visible", progress >= 0.56);
    if (els.storyLabelStay) els.storyLabelStay.classList.toggle("is-visible", progress >= 0.63);
    if (els.storyLabelLeave) els.storyLabelLeave.classList.toggle("is-visible", progress >= 0.70);
  }

  function drawCurrentFrame(force = false) {
    const p = spring.value;
    syncLabels(p);
    const idealIdx = Math.round(p * (SORT_FRAME_COUNT - 1));
    const actualIdx = findNearestLoadedFrame(idealIdx);
    if (actualIdx === -1) return;
    if (!force && actualIdx === drawnIndex) return;
    const img = frames[actualIdx];
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    drawnIndex = actualIdx;
    if (!section.classList.contains("is-canvas-ready")) {
      section.classList.add("is-canvas-ready");
    }
  }

  function measureScrollProgress() {
    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function tick(now) {
    if (shouldDisablePinnedStory()) {
      rafId = 0;
      return;
    }
    const dt = lastTick ? (now - lastTick) / 1000 : 1 / 60;
    lastTick = now;
    const moving = spring.step(dt);
    drawCurrentFrame(false);
    if (moving) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
      lastTick = 0;
    }
  }

  function scheduleSpringUpdate(immediate = false) {
    if (shouldDisablePinnedStory()) return;
    spring.setTarget(measureScrollProgress(), immediate);
    drawCurrentFrame(immediate);
    if (!immediate && !rafId) {
      lastTick = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function loadSingleFrame(idx) {
    if (frames[idx]) return Promise.resolve();
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = async () => {
        // Decode before first use so scrolling never waits on a picture
        await img.decode().catch(() => {});
        frames[idx] = img;
        if (drawnIndex === -1 || Math.abs(idx - Math.round(spring.value * (SORT_FRAME_COUNT - 1))) <= 3) {
          drawCurrentFrame(true);
        }
        resolve();
      };
      img.onerror = () => resolve();
      img.src = frameUrl(idx);
    });
  }

  async function startSequenceDownload() {
    if (loadingStarted || shouldDisablePinnedStory()) return;
    loadingStarted = true;
    section.classList.add("is-interactive");
    scheduleSpringUpdate(true);

    // Wave 1: keyframe stride 6 (21 frames) for instant smooth scrubbing
    const keyIndices = [];
    for (let i = 0; i < SORT_FRAME_COUNT; i += 6) keyIndices.push(i);
    if (keyIndices[keyIndices.length - 1] !== SORT_FRAME_COUNT - 1) {
      keyIndices.push(SORT_FRAME_COUNT - 1);
    }
    await Promise.all(keyIndices.map(loadSingleFrame));
    drawCurrentFrame(true);

    // Wave 2: fill intermediate frames in polite batches of 12
    const rest = [];
    for (let i = 0; i < SORT_FRAME_COUNT; i++) {
      if (!frames[i]) rest.push(i);
    }
    for (let b = 0; b < rest.length; b += 12) {
      if (shouldDisablePinnedStory()) break;
      await Promise.all(rest.slice(b, b + 12).map(loadSingleFrame));
    }
    drawCurrentFrame(true);
  }

  function enableDesktopStory() {
    if (shouldDisablePinnedStory()) {
      section.classList.remove("is-interactive", "is-canvas-ready");
      if (els.storyLabelBuy) els.storyLabelBuy.classList.add("is-visible");
      if (els.storyLabelStay) els.storyLabelStay.classList.add("is-visible");
      if (els.storyLabelLeave) els.storyLabelLeave.classList.add("is-visible");
      if (lazyObserver) {
        lazyObserver.disconnect();
        lazyObserver = null;
      }
      return;
    }

    if (loadingStarted) {
      section.classList.add("is-interactive");
      if (drawnIndex !== -1) section.classList.add("is-canvas-ready");
      scheduleSpringUpdate(true);
      return;
    }

    if (!lazyObserver && "IntersectionObserver" in window) {
      lazyObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            if (lazyObserver) {
              lazyObserver.disconnect();
              lazyObserver = null;
            }
            startSequenceDownload();
          }
        },
        { rootMargin: "-20px 0px 420px 0px" }
      );
      lazyObserver.observe(section);
    } else {
      startSequenceDownload();
    }
  }

  window.addEventListener("scroll", () => scheduleSpringUpdate(false), { passive: true });
  window.addEventListener("resize", () => scheduleSpringUpdate(true), { passive: true });
  phoneMq.addEventListener("change", enableDesktopStory);
  reducedMq.addEventListener("change", enableDesktopStory);

  enableDesktopStory();
}

/* ============================================================================
 * Step 4 of Motion Order: Gentle Arrival Settle on Tool Cards (Never Hidden)
 * ========================================================================== */
function initToolCardSettle() {
  if (prefersReducedMotion() || isPhoneViewport() || !("IntersectionObserver" in window)) return;
  const cards = Array.from(document.querySelectorAll(".settle-card"));
  if (cards.length === 0) return;

  const obs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("will-settle");
          entry.target.classList.add("is-settled");
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 }
  );

  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (rect.top > window.innerHeight + 24) {
      card.classList.add("will-settle");
      obs.observe(card);
    }
  }
}

/* Boot: Load example; if URL has ?example=, open straight at the tool */
const params = new URLSearchParams(window.location.search);
const hasExampleParam = params.has("example");
const initialSlug = params.get("example") === "khyaal" ? "khyaal" : "raji";

loadReadyExample(initialSlug, { syncUrl: hasExampleParam }).finally(() => {
  if (hasExampleParam) {
    jumpToTool({ instant: true });
  }
  window.requestAnimationFrame(() => {
    if (!hasExampleParam) {
      initOpeningHeroVideo();
    } else {
      // Defer hero video until user actually scrolls up near the opening screen
      const heroObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            heroObs.disconnect();
            initOpeningHeroVideo();
          }
        },
        { rootMargin: "-20px 0px 0px 0px" }
      );
      if (els.openingScreen) heroObs.observe(els.openingScreen);
    }
    initTopTabs();
    initPinnedScrollStory();
    initToolCardSettle();
  });
});
