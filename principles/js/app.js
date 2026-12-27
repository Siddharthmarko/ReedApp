((App) => {
  "use strict";

  const { state, dom, data, ui, accordion, sheets, modals, drag } = App;

  const REORDER_ICONS = {
    topic: [
      { tag: "rect", x: "3", y: "4", width: "18", height: "6", rx: "2" },
      { tag: "rect", x: "3", y: "14", width: "18", height: "6", rx: "2" }
    ],
    subtopic: [
      { d: "M4 6h16" },
      { d: "M8 12h12" },
      { d: "M8 18h12" },
      { tag: "circle", cx: "4.5", cy: "12", r: "1", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "4.5", cy: "18", r: "1", fill: "currentColor", stroke: "none" }
    ],
    item: [
      { d: "M10 6h10" },
      { d: "M10 12h10" },
      { d: "M10 18h10" },
      { tag: "circle", cx: "5", cy: "6", r: "1.2", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "5", cy: "12", r: "1.2", fill: "currentColor", stroke: "none" },
      { tag: "circle", cx: "5", cy: "18", r: "1.2", fill: "currentColor", stroke: "none" }
    ],
    check: [{ d: "M20 6 9 17l-5-5" }]
  };

  function isReorderPopoverOpen() {
    return Boolean(dom.reorderPopover && !dom.reorderPopover.hidden);
  }

  function closeReorderPopover() {
    if (!dom.reorderPopover || !dom.reorderMenuBtn || !isReorderPopoverOpen()) return;
    dom.reorderPopover.hidden = true;
    dom.reorderMenuBtn.setAttribute("aria-expanded", "false");
    accordion.updateReorderChrome();
    if (App.history) {
      App.history.pop("reorder-popover");
    }
  }

  function setReorderMode(mode) {
    const nextMode = state.reorderMode === mode ? null : mode;
    state.reorderMode = nextMode;
    closeReorderPopover();

    if (nextMode === "subtopic") {
      const hasExpandedReorderable = state.principles.some(
        (t) => state.expandedTopicIds.has(t.id) && t.subtopics.length > 1
      );
      if (!hasExpandedReorderable) {
        const first = state.principles.find((t) => t.subtopics.length > 1);
        if (first) state.expandedTopicIds.add(first.id);
      }
    } else if (nextMode === "item") {
      const hasExpandedReorderable = state.principles.some(
        (t) =>
          state.expandedTopicIds.has(t.id) &&
          t.subtopics.some((s) => s.items.length > 1)
      );
      if (!hasExpandedReorderable) {
        const first = state.principles.find((t) =>
          t.subtopics.some((s) => s.items.length > 1)
        );
        if (first) state.expandedTopicIds.add(first.id);
      }
    }

    accordion.render();
  }

  function buildReorderPopover() {
    if (!dom.reorderPopover) return;
    dom.reorderPopover.innerHTML = "";

    const header = document.createElement("div");
    header.className = "reorder-popover-header";
    header.textContent = "Reorder";
    dom.reorderPopover.appendChild(header);

    const isSearching = state.searchQuery.trim().length > 0;
    const totalTopics = state.principles.length;
    const hasSubtopics = state.principles.some((t) => t.subtopics.length > 0);
    const canReorderSubtopics = state.principles.some((t) => t.subtopics.length > 1);
    const hasItems = state.principles.some((t) =>
      t.subtopics.some((s) => s.items.length > 0)
    );
    const canReorderItems = state.principles.some((t) =>
      t.subtopics.some((s) => s.items.length > 1)
    );

    if (isSearching) {
      const note = document.createElement("div");
      note.className = "reorder-popover-note";
      note.textContent = "Clear search to reorder items.";
      dom.reorderPopover.appendChild(note);
    }

    const options = [
      {
        mode: "topic",
        title: "Topics",
        desc: totalTopics > 1 ? "Drag top-level cards" : "Add 2+ topics to reorder",
        show: true,
        enabled: !isSearching && totalTopics > 1
      }
    ];

    if (hasSubtopics) {
      options.push({
        mode: "subtopic",
        title: "Subtopics",
        desc: canReorderSubtopics ? "Within each topic" : "Need 2+ in a topic",
        show: true,
        enabled: !isSearching && canReorderSubtopics
      });
    }

    if (hasItems) {
      options.push({
        mode: "item",
        title: "Principles",
        desc: canReorderItems ? "Nested inside subtopics" : "Need 2+ in a subtopic",
        show: true,
        enabled: !isSearching && canReorderItems
      });
    }

    options.forEach((opt) => {
      const isSelected = state.reorderMode === opt.mode;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `reorder-option-btn${isSelected ? " is-selected" : ""}`;
      btn.setAttribute("role", "menuitemradio");
      btn.setAttribute("aria-checked", String(isSelected));
      btn.disabled = !opt.enabled;

      const iconWrap = document.createElement("span");
      iconWrap.className = "reorder-option-icon";
      iconWrap.appendChild(ui.createSvgIcon(REORDER_ICONS[opt.mode], 15, 2));

      const copy = document.createElement("span");
      copy.className = "reorder-option-copy";

      const title = document.createElement("span");
      title.className = "reorder-option-title";
      title.textContent = opt.title;

      const desc = document.createElement("span");
      desc.className = "reorder-option-desc";
      desc.textContent = opt.desc;

      copy.append(title, desc);
      btn.append(iconWrap, copy);

      if (isSelected) {
        const check = document.createElement("span");
        check.className = "reorder-option-check";
        check.appendChild(ui.createSvgIcon(REORDER_ICONS.check, 15, 2.4));
        btn.appendChild(check);
      }

      btn.addEventListener("click", () => setReorderMode(opt.mode));
      dom.reorderPopover.appendChild(btn);
    });

    if (state.reorderMode) {
      const divider = document.createElement("div");
      divider.className = "reorder-divider";
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "reorder-option-btn is-done";
      doneBtn.setAttribute("role", "menuitem");
      doneBtn.textContent = "Done reordering";
      doneBtn.addEventListener("click", () => setReorderMode(null));
      dom.reorderPopover.append(divider, doneBtn);
    }
  }

  function toggleReorderPopover() {
    if (!dom.reorderPopover || !dom.reorderMenuBtn) return;
    if (isReorderPopoverOpen()) {
      closeReorderPopover();
    } else {
      buildReorderPopover();
      dom.reorderPopover.hidden = false;
      dom.reorderMenuBtn.setAttribute("aria-expanded", "true");
      accordion.updateReorderChrome();
      if (App.history) {
        App.history.push("reorder-popover", closeReorderPopover);
      }
    }
  }

  function updateStickyState() {
    if (!dom.stickyToolbar) return;
    const isStuck = dom.stickyToolbar.getBoundingClientRect().top <= 1 && window.scrollY > 12;
    dom.stickyToolbar.classList.toggle("is-stuck", isStuck);
  }

  function scrollToTopInstant() {
    if (window.scrollY === 0) return;
    const prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = prev;
    updateStickyState();
  }

  function focusSearchInput() {
    try {
      dom.searchInput.focus({ preventScroll: true });
    } catch (err) {
      dom.searchInput.focus();
    }
  }

  function allowsNativeSelection(target) {
    const el = target && target.nodeType === 1 ? target : target && target.parentElement;
    if (!el || typeof el.closest !== "function") return false;
    return Boolean(el.closest("input, textarea, [contenteditable='true'], #brEnText"));
  }

  function bindEvents() {
    // Prevent browser text-selection callouts, long-press menus, and drag ghosts
    // outside editable fields and the Reader's English highlight surface.
    document.addEventListener("contextmenu", (e) => {
      if (!allowsNativeSelection(e.target)) {
        e.preventDefault();
      }
    });

    document.addEventListener("selectstart", (e) => {
      if (!allowsNativeSelection(e.target)) {
        e.preventDefault();
      }
    });

    document.addEventListener("dragstart", (e) => {
      if (!allowsNativeSelection(e.target)) {
        e.preventDefault();
      }
    });

    dom.searchInput.addEventListener("focus", () => {
      scrollToTopInstant();
    });

    dom.searchInput.addEventListener("input", () => {
      state.searchQuery = dom.searchInput.value;
      dom.searchClearBtn.classList.toggle("visible", state.searchQuery.length > 0);
      closeReorderPopover();
      accordion.render();
      scrollToTopInstant();
    });

    dom.searchClearBtn.addEventListener("click", () => {
      state.searchQuery = "";
      dom.searchInput.value = "";
      dom.searchClearBtn.classList.remove("visible");
      accordion.render();
      scrollToTopInstant();
      focusSearchInput();
    });

    dom.toggleAllBtn.addEventListener("click", () => {
      closeReorderPopover();
      const allOpen =
        state.principles.length > 0 &&
        state.principles.every((t) => state.expandedTopicIds.has(t.id));
      if (allOpen) {
        state.expandedTopicIds.clear();
      } else {
        state.principles.forEach((t) => state.expandedTopicIds.add(t.id));
      }
      accordion.render();
    });

    if (dom.reorderMenuBtn) {
      dom.reorderMenuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleReorderPopover();
      });
    }

    if (dom.reorderDoneBtn) {
      dom.reorderDoneBtn.addEventListener("click", () => setReorderMode(null));
    }

    document.addEventListener("click", (e) => {
      if (
        isReorderPopoverOpen() &&
        !dom.reorderPopover.contains(e.target) &&
        !dom.reorderMenuBtn.contains(e.target)
      ) {
        closeReorderPopover();
      }
    });

    window.addEventListener("scroll", updateStickyState, { passive: true });

    dom.dockHomeBtn.addEventListener("click", () => {
      closeReorderPopover();
      if (state.searchQuery) {
        state.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchClearBtn.classList.remove("visible");
        accordion.render();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dom.dockSearchBtn.addEventListener("click", () => {
      closeReorderPopover();
      scrollToTopInstant();
      focusSearchInput();
    });

    dom.dockExportBtn.addEventListener("click", () => {
      closeReorderPopover();
      modals.exportPrinciplesToJsonFile();
    });
    dom.dockResetBtn.addEventListener("click", () => {
      closeReorderPopover();
      modals.openResetModal();
    });
    dom.dockNewTopicBtn.addEventListener("click", () => {
      closeReorderPopover();
      sheets.openNewTopicSheet();
    });

    dom.sheetCloseBtn.addEventListener("click", sheets.closeSheet);
    dom.sheetBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.sheetBackdrop) sheets.closeSheet();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (document.body.classList.contains("reader-open")) {
          return;
        }
        if (dom.resetModalBackdrop.classList.contains("is-visible")) {
          modals.closeResetModal();
        } else if (dom.sheetBackdrop.classList.contains("is-visible")) {
          sheets.closeSheet();
        } else if (isReorderPopoverOpen()) {
          closeReorderPopover();
        } else if (state.reorderMode) {
          setReorderMode(null);
        }
      }
    });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
  }

  function initApp() {
    modals.initResetModal();
    drag.initDragAndDrop();
    bindEvents();
    registerServiceWorker();
    state.principles = data.loadPrinciples();
    if (state.principles.length > 0) {
      state.expandedTopicIds.add(state.principles[0].id);
    }
    accordion.render();
  }

  initApp();
})(window.PrinciplesApp);
