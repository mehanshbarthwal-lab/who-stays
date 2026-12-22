import {
  MAX_TOTAL_CHARS,
  parseReviewsInput,
  detectOddPatterns,
  computePriceCheck,
  buildFounderQuestions
} from "./core.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const state = {
  mode: "raji", // 'raji' | 'khyaal' | 'paste'
  currentDataset: null,
  exampleCache: {},
  dropoffAnimatedOnce: false,
  dropoffObserver: null,
  motionPaused: false
};

const els = {
  btnHeroRaji: document.getElementById("btn-hero-raji"),
  btnHeroPaste: document.getElementById("btn-hero-paste"),
  btnRaji: document.getElementById("btn-example-raji"),
  btnKhyaal: document.getElementById("btn-example-khyaal"),
  btnOpenPaste: document.getElementById("btn-open-paste"),
  pastePanel: document.getElementById("paste-panel"),
  selectProductKind: document.getElementById("select-product-kind"),
  datasetDesc: document.getElementById("dataset-descriptor"),
  overallRatingNote: document.getElementById("overall-rating-note"),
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
  svg.appendChild(svgEl("path", {
    d: "M4 6l4 4 4-4",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.6",
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  }));
  return svg;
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

function applyBucketWording(productKind) {
  const isGame = productKind === "game";
  els.headingReasons.textContent = isGame
    ? "Why people buy, stay, and stop playing"
    : "Why people pay, stay, and leave";
  els.tagPay.textContent = isGame ? "Buy" : "Pay";
  els.titlePay.textContent = isGame ? "Why people buy" : "Why people pay";
  els.tagStay.textContent = "Stay";
  els.titleStay.textContent = "Why they stay";
  els.tagLeave.textContent = isGame ? "Stop playing" : "Leave";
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

function renderReasonsLedger(verifiedBuckets, stats, providerUsed, productKind) {
  applyBucketWording(productKind);
  let totalVerifiedReasons = 0;

  for (const bucketKey of ["pay", "stay", "leave"]) {
    const container = els.bucketLists[bucketKey];
    const countNode = els.bucketCounts[bucketKey];
    clearNode(container);

    const reasons = Array.isArray(verifiedBuckets?.[bucketKey]) ? verifiedBuckets[bucketKey] : [];
    const strongReasons = reasons.filter((r) => !r.notEnoughProof);
    totalVerifiedReasons += strongReasons.length;
    countNode.textContent = `${strongReasons.length} with 3+ reviews`;

    if (reasons.length === 0) {
      const msg = stats?.insufficientTotalSample
        ? `Not enough proof (only ${stats.totalReviews} ${stats.totalReviews === 1 ? "review" : "reviews"} loaded; at least 3 verified reviews are required for a proved reason).`
        : "Not enough proof (fewer than 3 verified reviews in this sample matched a specific reason here).";
      container.appendChild(el("div", "empty-proof-card", msg));
      continue;
    }

    if (strongReasons.length === 0) {
      container.appendChild(
        el("div", "empty-proof-card", "Not enough proof: every candidate reason below has fewer than 3 verified reviews.")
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
      container.appendChild(details);
    }
  }

  els.jumpReasons.textContent = String(totalVerifiedReasons);

  const vq = stats?.verifiedQuotesTotal ?? 0;
  const dq = stats?.droppedQuotesTotal ?? 0;
  const srcNote = providerUsed ? ` · ${providerUsed}` : "";
  els.proofAuditPill.textContent = `Code proof check: ${vq} quotes verified, ${dq} non matching dropped${srcNote}`;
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

    svg.appendChild(svgEl("rect", {
      x: barX,
      y: y + 5,
      width: maxBarW,
      height: 18,
      rx: 4,
      class: "bar-track"
    }));

    svg.appendChild(svgEl("rect", {
      x: barX,
      y: y + 5,
      width: w,
      height: 18,
      rx: 4,
      class: `${toneClass} bar-draw-once${staggerClass}`
    }));

    const valTxt = svgEl("text", {
      x: barX + maxBarW + 10,
      y: y + 18,
      class: "svg-num"
    });
    valTxt.textContent = `${pct.toFixed(1)}%`;
    svg.appendChild(valTxt);
  });

  els.dropoffChartWrap.appendChild(svg);

  const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!state.dropoffAnimatedOnce && !reducedMotion) {
    if ("IntersectionObserver" in window) {
      state.dropoffObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            state.dropoffAnimatedOnce = true;
            els.dropoffChartWrap.classList.add("is-drawing-bars");
            if (state.dropoffObserver) {
              state.dropoffObserver.disconnect();
              state.dropoffObserver = null;
            }
          }
        },
        { threshold: 0.15 }
      );
      state.dropoffObserver.observe(els.sectionDropoff);
    } else {
      state.dropoffAnimatedOnce = true;
      els.dropoffChartWrap.classList.add("is-drawing-bars");
    }
  }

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
    card.appendChild(el("p", "pattern-body", `Only ${oddPatterns.datedReviewCount} dated reviews in sample; at least 6 dated reviews are needed to check daily clusters.`));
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
        `No single day spikes (6+ ${posWord} reviews), repeated 5 word phrases, or rating reward mentions detected across ${oddPatterns.datedReviewCount} dated reviews. Note: our way of picking reviews can also cause smaller date groups.`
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

    const lbl = svgEl("text", {
      x: 4,
      y: y + 17,
      class: r.strong ? "svg-label-strong" : "svg-label"
    });
    lbl.textContent = r.label;
    svg.appendChild(lbl);

    svg.appendChild(svgEl("rect", {
      x: barX,
      y: y + 4,
      width: maxBarW,
      height: 18,
      rx: 4,
      class: "bar-track"
    }));

    svg.appendChild(svgEl("rect", {
      x: barX,
      y: y + 4,
      width: w,
      height: 18,
      rx: 4,
      class: r.barClass
    }));

    const valTxt = svgEl("text", {
      x: barX + maxBarW + 10,
      y: y + 17,
      class: "svg-num"
    });
    valTxt.textContent = formatInr(r.val);
    svg.appendChild(valTxt);
  });

  els.priceChartWrap.appendChild(svg);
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

  if (dataset.meta?.selectionMethod) {
    els.selectionNote.textContent = dataset.meta.selectionMethod;
    els.selectionNote.hidden = false;
  } else {
    els.selectionNote.textContent = "";
    els.selectionNote.hidden = true;
  }

  if (dataset.defaultPricing && !dataset.meta?.hidePriceCheck) {
    els.inputMonthly.value = dataset.defaultPricing.monthlyPrice ?? "";
    els.inputYearly.value = dataset.defaultPricing.yearlyPrice ?? "";
    els.inputUpfront.value = dataset.defaultPricing.upfrontPrice ?? "";
    els.inputMonths.value = dataset.defaultPricing.upfrontMonths ?? 60;
    if (dataset.defaultPricing.leavingRatePct !== undefined) {
      els.inputLeaving.value = dataset.defaultPricing.leavingRatePct;
    }
  }

  renderReasonsLedger(dataset.verifiedBuckets, dataset.stats, dataset.providerUsed, productKind);
  renderWherePlayersStop(dataset.wherePlayersStop || null);
  renderOddPatterns(dataset.oddPatterns, productKind);
  recalculateLivePriceAndQuestions();
}

async function loadReadyExample(slug) {
  setActiveTab(slug);
  showStatus("");
  try {
    if (!state.exampleCache[slug]) {
      els.datasetDesc.textContent = `Loading ${slug} verified example…`;
      const resp = await fetch(`/examples/${slug}.json`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      state.exampleCache[slug] = await resp.json();
    }
    const url = new URL(window.location.href);
    url.searchParams.set("example", slug);
    window.history.replaceState({}, "", url);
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
          descriptor: `Pasted sample · ${parsed.reviews.length} de identified ${parsed.reviews.length === 1 ? "review" : "reviews"} (deterministic code checks active)`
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
        payload?.error || "Live AI sorting is unavailable right now. Deterministic Odd patterns and Price check ran locally below, and ready examples remain open."
      );
      return;
    }

    const dupNote = parsed.duplicateRowsDropped > 0 ? ` (${parsed.duplicateRowsDropped} exact duplicate rows skipped)` : "";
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
    showStatus(`Verified ${payload.stats.verifiedQuotesTotal} verbatim quotes across ${payload.reviews.length} reviews.`, "info");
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
    showStatus("Network request failed. Deterministic Odd patterns and Price check ran locally below; ready examples remain available.");
  } finally {
    els.btnRunAnalyze.disabled = false;
    els.btnRunAnalyze.textContent = "Sort & verify reviews";
  }
}

function updateCharCounter() {
  const len = els.reviewsTextarea.value.length;
  els.charCounter.textContent = `${len.toLocaleString("en-IN")} / ${MAX_TOTAL_CHARS.toLocaleString("en-IN")} chars`;
}

function prefersReducedMotion() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function openPasteDrawer({ scrollIntoView = false } = {}) {
  const comingFromExample = state.mode !== "paste";
  setActiveTab("paste");
  if (comingFromExample) {
    els.overallRatingNote.hidden = true;
    els.selectionNote.hidden = true;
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
  if (scrollIntoView && els.pastePanel) {
    els.pastePanel.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
  }
  els.reviewsTextarea.focus();
}

els.btnRaji.addEventListener("click", () => loadReadyExample("raji"));
els.btnKhyaal.addEventListener("click", () => loadReadyExample("khyaal"));
els.btnOpenPaste.addEventListener("click", () => openPasteDrawer({ scrollIntoView: false }));

if (els.btnHeroRaji) {
  els.btnHeroRaji.addEventListener("click", async () => {
    await loadReadyExample("raji");
    const target = document.getElementById("section-reasons");
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  });
}

if (els.btnHeroPaste) {
  els.btnHeroPaste.addEventListener("click", () => openPasteDrawer({ scrollIntoView: true }));
}

function initAmbientMediaController() {
  const videos = Array.from(document.querySelectorAll("video.media-video"));
  const toggleButtons = Array.from(document.querySelectorAll("[data-motion-toggle]"));
  if (videos.length === 0 || typeof window.matchMedia !== "function") return;

  const phoneMq = window.matchMedia("(max-width: 767px)");
  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ratios = new Map(videos.map((v) => [v, 0]));
  let lazyObserver = null;
  let playObserver = null;

  function shouldDisableVideo() {
    return phoneMq.matches || reducedMq.matches;
  }

  function syncToggleButtons() {
    const label = state.motionPaused ? "Play motion" : "Pause motion";
    const pressed = state.motionPaused ? "true" : "false";
    document.body.classList.toggle("is-motion-paused", state.motionPaused);
    for (const btn of toggleButtons) {
      btn.textContent = label;
      btn.setAttribute("aria-pressed", pressed);
    }
  }

  function hydrateVideo(video) {
    if (shouldDisableVideo()) return;
    if (!video.getAttribute("src") && video.dataset.src) {
      video.setAttribute("src", video.dataset.src);
      video.load();
    }
  }

  function enforceSinglePlayingVideo() {
    if (shouldDisableVideo() || state.motionPaused || document.hidden) {
      for (const v of videos) {
        if (!v.paused) v.pause();
      }
      return;
    }

    let winner = null;
    let bestRatio = 0.12;
    for (const v of videos) {
      const r = ratios.get(v) || 0;
      if (r >= bestRatio) {
        bestRatio = r;
        winner = v;
      }
    }

    for (const v of videos) {
      if (v === winner) {
        hydrateVideo(v);
        if (v.paused) {
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      } else if (!v.paused) {
        v.pause();
      }
    }
  }

  function teardownVideoMode() {
    if (lazyObserver) {
      lazyObserver.disconnect();
      lazyObserver = null;
    }
    if (playObserver) {
      playObserver.disconnect();
      playObserver = null;
    }
    for (const v of videos) {
      ratios.set(v, 0);
      if (!v.paused) v.pause();
      if (v.hasAttribute("src")) {
        v.removeAttribute("src");
        v.load();
      }
    }
  }

  function setupVideoMode() {
    if (shouldDisableVideo()) {
      teardownVideoMode();
      return;
    }
    if (lazyObserver || playObserver || !("IntersectionObserver" in window)) return;

    lazyObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hydrateVideo(entry.target);
            if (lazyObserver) lazyObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "220px 0px" }
    );

    playObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        enforceSinglePlayingVideo();
      },
      { threshold: [0, 0.12, 0.35, 0.6, 0.85, 1] }
    );

    for (const v of videos) {
      if (!v.getAttribute("src")) lazyObserver.observe(v);
      playObserver.observe(v);
    }
  }

  for (const btn of toggleButtons) {
    btn.addEventListener("click", () => {
      state.motionPaused = !state.motionPaused;
      syncToggleButtons();
      enforceSinglePlayingVideo();
    });
  }

  document.addEventListener("visibilitychange", enforceSinglePlayingVideo);
  phoneMq.addEventListener("change", setupVideoMode);
  reducedMq.addEventListener("change", setupVideoMode);

  syncToggleButtons();
  setupVideoMode();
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
  showStatus(`Loaded ${file.name}. Press "Sort & verify reviews" to run.`, "info");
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

// Default to Raji, or ?example=khyaal, then start ambient media observer once initial layout height is settled
const params = new URLSearchParams(window.location.search);
const initialSlug = params.get("example") === "khyaal" ? "khyaal" : "raji";
loadReadyExample(initialSlug).finally(() => {
  initAmbientMediaController();
});
