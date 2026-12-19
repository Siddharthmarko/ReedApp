((App) => {
  "use strict";

  let toastTimer = null;
  let savePillTimer = null;

  const state = {
    principles: [],
    expandedTopicIds: new Set(),
    searchQuery: "",
    reorderMode: null, // null | "topic" | "subtopic" | "item"
    activeSheetContext: null,
    resetStep: 0
  };

  const dom = {
    topicsContainer: document.getElementById("topicsContainer"),
    stickyToolbar: document.getElementById("stickyToolbar"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    toggleAllBtn: document.getElementById("toggleAllBtn"),
    toggleAllText: document.getElementById("toggleAllText"),
    reorderMenuBtn: document.getElementById("reorderMenuBtn"),
    reorderPopover: document.getElementById("reorderPopover"),
    reorderBanner: document.getElementById("reorderBanner"),
    reorderBannerText: document.getElementById("reorderBannerText"),
    reorderDoneBtn: document.getElementById("reorderDoneBtn"),
    bottomHint: document.getElementById("bottomHint"),
    overviewPill: document.getElementById("overviewPill"),
    statsText: document.getElementById("statsText"),
    overviewRingProgress: document.getElementById("overviewRingProgress"),
    overviewRingCount: document.getElementById("overviewRingCount"),
    savedStatusPill: document.getElementById("savedStatusPill"),
    savedStatusText: document.getElementById("savedStatusText"),
    headerNewTopicBtn: document.getElementById("headerNewTopicBtn"),

    dockHomeBtn: document.getElementById("dockHomeBtn"),
    dockSearchBtn: document.getElementById("dockSearchBtn"),
    dockExportBtn: document.getElementById("dockExportBtn"),
    dockNewTopicBtn: document.getElementById("dockNewTopicBtn"),

    exportBtnFooter: document.getElementById("exportBtnFooter"),
    resetBtnFooter: document.getElementById("resetBtnFooter"),

    sheetBackdrop: document.getElementById("sheetBackdrop"),
    sheetBadge: document.getElementById("sheetBadge"),
    sheetTitle: document.getElementById("sheetTitle"),
    sheetBody: document.getElementById("sheetBody"),
    sheetCloseBtn: document.getElementById("sheetCloseBtn"),

    resetModalBackdrop: document.getElementById("resetModalBackdrop"),
    resetStepPill: document.getElementById("resetStepPill"),
    resetModalTitle: document.getElementById("resetModalTitle"),
    resetModalDesc: document.getElementById("resetModalDesc"),
    resetCancelBtn: document.getElementById("resetCancelBtn"),
    resetProceedBtn: document.getElementById("resetProceedBtn"),

    toastEl: document.getElementById("toast"),
    toastMessageEl: document.getElementById("toastMessage")
  };

  function pluralize(count, singular, plural) {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  function flashSavedIndicator() {
    dom.savedStatusPill.classList.add("is-saving");
    dom.savedStatusText.textContent = "Saved locally";
    clearTimeout(savePillTimer);
    savePillTimer = setTimeout(() => {
      dom.savedStatusPill.classList.remove("is-saving");
    }, 900);
  }

  function showToast(message) {
    dom.toastMessageEl.textContent = message;
    dom.toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toastEl.classList.remove("is-visible");
    }, 2500);
  }

  function persistPrinciples(showSavedFlash = true) {
    try {
      App.data.savePrinciples(state.principles);
      if (showSavedFlash) {
        flashSavedIndicator();
      }
    } catch (err) {
      console.error("Failed to save to localStorage:", err);
      showToast("Storage error: unable to save locally");
    }
  }

  /** Highlight matching search substring safely using DOM nodes. */
  function appendHighlightedText(parentEl, text, query) {
    if (!query) {
      parentEl.textContent = text;
      return;
    }
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();
    let lastIndex = 0;
    let idx = lowerText.indexOf(lowerQuery);

    if (idx === -1) {
      parentEl.textContent = text;
      return;
    }

    while (idx !== -1) {
      if (idx > lastIndex) {
        parentEl.appendChild(document.createTextNode(text.slice(lastIndex, idx)));
      }
      const mark = document.createElement("mark");
      mark.className = "hl";
      mark.textContent = text.slice(idx, idx + query.length);
      parentEl.appendChild(mark);

      lastIndex = idx + query.length;
      idx = lowerText.indexOf(lowerQuery, lastIndex);
    }

    if (lastIndex < text.length) {
      parentEl.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function createSvgIcon(paths, size = 16, strokeWidth = 2) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    paths.forEach((d) => {
      const el = document.createElementNS(svgNS, d.tag || "path");
      Object.entries(d).forEach(([k, v]) => {
        if (k !== "tag") el.setAttribute(k, v);
      });
      svg.appendChild(el);
    });
    return svg;
  }

  function createDotsIcon(size = 16) {
    return createSvgIcon([
      { tag: "circle", cx: "5", cy: "12", r: "1.4", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "12", cy: "12", r: "1.4", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "19", cy: "12", r: "1.4", fill: "currentColor", stroke: "none" }
    ], size, 2);
  }

  function createGripIcon(size = 15) {
    return createSvgIcon([
      { tag: "circle", cx: "9", cy: "5", r: "1.35", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "15", cy: "5", r: "1.35", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "9", cy: "12", r: "1.35", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "15", cy: "12", r: "1.35", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "9", cy: "19", r: "1.35", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "15", cy: "19", r: "1.35", fill: "currentColor", stroke: "none" }
    ], size, 2);
  }

  App.state = state;
  App.dom = dom;
  App.persistPrinciples = persistPrinciples;
  App.ui = {
    pluralize,
    flashSavedIndicator,
    showToast,
    appendHighlightedText,
    createSvgIcon,
    createDotsIcon,
    createGripIcon
  };
})(window.PrinciplesApp);
