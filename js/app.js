((App) => {
  "use strict";

  const { state, dom, data, accordion, sheets, modals, drag } = App;

  function bindEvents() {
    dom.searchInput.addEventListener("input", () => {
      state.searchQuery = dom.searchInput.value;
      dom.searchClearBtn.classList.toggle("visible", state.searchQuery.length > 0);
      accordion.render();
    });

    dom.searchClearBtn.addEventListener("click", () => {
      state.searchQuery = "";
      dom.searchInput.value = "";
      dom.searchClearBtn.classList.remove("visible");
      dom.searchInput.focus();
      accordion.render();
    });

    dom.toggleAllBtn.addEventListener("click", () => {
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

    dom.dockHomeBtn.addEventListener("click", () => {
      if (state.searchQuery) {
        state.searchQuery = "";
        dom.searchInput.value = "";
        dom.searchClearBtn.classList.remove("visible");
        accordion.render();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dom.dockSearchBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => dom.searchInput.focus(), 180);
    });

    dom.dockExportBtn.addEventListener("click", modals.exportPrinciplesToClipboard);
    dom.exportBtnFooter.addEventListener("click", modals.exportPrinciplesToClipboard);
    dom.resetBtnFooter.addEventListener("click", modals.openResetModal);
    dom.dockNewTopicBtn.addEventListener("click", sheets.openNewTopicSheet);
    if (dom.headerNewTopicBtn) {
      dom.headerNewTopicBtn.addEventListener("click", sheets.openNewTopicSheet);
    }

    dom.sheetCloseBtn.addEventListener("click", sheets.closeSheet);
    dom.sheetBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.sheetBackdrop) sheets.closeSheet();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (dom.resetModalBackdrop.classList.contains("is-visible")) {
          modals.closeResetModal();
        } else if (dom.sheetBackdrop.classList.contains("is-visible")) {
          sheets.closeSheet();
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
