((Reader) => {
  "use strict";

  if (!Reader || !Reader.rootEl) return;

  const App = window.PrinciplesApp;
  const { rootEl, state, dom, constants, utils, db, library, highlights, view, mobileLandscapeMQ } = Reader;

  function openTranscriptRecord(record) {
    if (!record || !Array.isArray(record.pairs) || record.pairs.length === 0) {
      utils.showError("This transcript has no readable sentence pairs.");
      return;
    }

    state.activeTranscriptId = record.id || null;
    state.activeTranscriptTitle = record.title || "";
    state.pairs = record.pairs;
    state.currentIndex = Math.max(0, Math.min(record.currentIndex || 0, state.pairs.length - 1));
    state.viewMode = record.viewMode === "hi" || record.viewMode === "both" ? record.viewMode : "en";

    if (state.activeTranscriptId && state.activeTranscriptId !== constants.SAMPLE_ID && state.dbReady) {
      db.setMeta(constants.META_LAST_ID, state.activeTranscriptId).catch(() => {});
    }

    state.pendingSelection = null;
    highlights.hideHighlightPopover();
    utils.clearBanners();
    dom.importScreen.classList.add("br-hidden");
    dom.readerShell.classList.remove("br-hidden");
    if (App && App.history) {
      App.history.push("reader-reading", () => openLibraryView("transcripts"));
    }
    view.renderReader();
  }

  function openLibraryView(initialTab, filterTranscript = null) {
    db.cancelScheduledSave();
    state.pendingSelection = null;
    highlights.hideHighlightPopover();
    if (state.activeTranscriptId && state.activeTranscriptId !== constants.SAMPLE_ID && state.dbReady) {
      db.getTranscript(state.activeTranscriptId)
        .then((existing) => {
          if (!existing) return null;
          existing.currentIndex = state.currentIndex;
          existing.viewMode = state.viewMode;
          existing.updatedAt = Date.now();
          return db.putTranscript(existing);
        })
        .then(() => library.refreshLibrary())
        .catch(() => library.refreshLibrary());
    } else {
      library.refreshLibrary();
    }

    if (initialTab === "highlights" && filterTranscript && filterTranscript.id) {
      state.highlightsFilterTranscriptId = filterTranscript.id;
      state.highlightsFilterTitle = filterTranscript.title || "Untitled";
    } else {
      state.highlightsFilterTranscriptId = null;
      state.highlightsFilterTitle = "";
    }

    highlights.setLibraryTab(initialTab === "highlights" ? "highlights" : "transcripts");
    dom.readerShell.classList.add("br-hidden");
    utils.clearBanners();
    dom.importScreen.classList.remove("br-hidden");
    if (App && App.history) {
      App.history.pop("reader-reading");
    }
  }

  // Overlay Show / Hide & Rotation Auto-Switch
  function showOverlay(source) {
    if (!state.isOpen) {
      state.isOpen = true;
      state.openSource = source || "manual";
      rootEl.classList.remove("br-hidden");
      document.body.classList.add("reader-open");
      if (App && App.ui && App.ui.setThemeColor) {
        App.ui.setThemeColor("#F7F4EB");
      }
      if (App && App.history) {
        App.history.push("reader", () => hideOverlay(true));
      }
    } else if (source === "manual") {
      state.openSource = "manual";
    }

    // If reading mode is already active in this session, keep it visible
    if (state.pairs.length > 0 && !dom.readerShell.classList.contains("br-hidden")) {
      requestAnimationFrame(view.fitTextToScreen);
      return;
    }

    // Otherwise open on the Sketchbook menu / transcript library screen
    dom.readerShell.classList.add("br-hidden");
    dom.importScreen.classList.remove("br-hidden");
    library.refreshLibrary();
  }

  function hideOverlay(fromUserAction) {
    if (!state.isOpen) return;
    if (fromUserAction && utils.isMobileLandscape()) {
      state.userDismissedInLandscape = true;
    }
    if (state.activeTranscriptId && state.activeTranscriptId !== constants.SAMPLE_ID && state.dbReady) {
      db.scheduleSaveProgress();
    }
    state.pendingSelection = null;
    highlights.hideHighlightPopover();
    state.isOpen = false;
    state.openSource = null;
    if (dom.pasteDrawer && !dom.pasteDrawer.classList.contains("br-hidden")) {
      dom.pasteDrawer.classList.add("br-hidden");
    }
    if (dom.togglePasteBtn) {
      dom.togglePasteBtn.classList.remove("is-active");
      dom.togglePasteBtn.setAttribute("aria-expanded", "false");
    }
    if (dom.exportDrawer && !dom.exportDrawer.classList.contains("br-hidden")) {
      dom.exportDrawer.classList.add("br-hidden");
    }
    if (dom.toggleExportBtn) {
      dom.toggleExportBtn.classList.remove("is-active");
      dom.toggleExportBtn.setAttribute("aria-expanded", "false");
    }
    rootEl.classList.add("br-hidden");
    document.body.classList.remove("reader-open");
    if (App && App.ui && App.ui.setThemeColor) {
      App.ui.setThemeColor("#F7F6F3");
    }
    if (App && App.history) {
      App.history.pop("reader");
    }
  }

  function handleOrientationEvaluate() {
    const mobileLand = utils.isMobileLandscape();
    if (mobileLand) {
      if (!state.isOpen && !state.userDismissedInLandscape) {
        showOverlay("auto");
      } else if (state.isOpen) {
        requestAnimationFrame(view.fitTextToScreen);
      }
    } else {
      // Back in portrait (or large desktop viewport)
      state.userDismissedInLandscape = false;
      if (state.isOpen && state.openSource === "auto") {
        hideOverlay(false);
      } else if (state.isOpen) {
        requestAnimationFrame(view.fitTextToScreen);
      }
    }
  }

  function bindEvents() {
    if (dom.dockReaderBtn) {
      dom.dockReaderBtn.addEventListener("click", () => showOverlay("manual"));
    }

    dom.importBackBtn.addEventListener("click", () => hideOverlay(true));
    dom.readerBackBtn.addEventListener("click", () => openLibraryView("transcripts"));
    dom.changeFileBtn.addEventListener("click", () => openLibraryView("transcripts"));
    if (dom.openHighlightsBtn) {
      dom.openHighlightsBtn.addEventListener("click", () => {
        const filter = state.activeTranscriptId
          ? { id: state.activeTranscriptId, title: state.activeTranscriptTitle }
          : null;
        openLibraryView("highlights", filter);
      });
    }

    if (dom.clearHlFilterBtn) {
      dom.clearHlFilterBtn.addEventListener("click", highlights.clearHighlightsFilter);
    }

    if (dom.tabTranscripts) {
      dom.tabTranscripts.addEventListener("click", () => highlights.setLibraryTab("transcripts"));
    }
    if (dom.tabHighlights) {
      dom.tabHighlights.addEventListener("click", () => highlights.setLibraryTab("highlights"));
    }
    if (dom.highlightsSearch) {
      dom.highlightsSearch.addEventListener("input", highlights.renderHighlightsList);
    }
    if (dom.exportAllHlBtn) {
      dom.exportAllHlBtn.addEventListener("click", () => {
        library.handleExportHighlights(state.highlightsFilterTranscriptId || constants.EXPORT_SCOPE_ALL);
      });
    }

    if (dom.hlPopoverDeleteBtn) {
      dom.hlPopoverDeleteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.activePopoverHighlightId) {
          highlights.deleteHighlight(state.activePopoverHighlightId);
        }
      });
    }

    document.addEventListener("selectionchange", highlights.onSelectionChange);
    document.addEventListener("touchstart", highlights.onDocumentPointerDownCapture, { capture: true, passive: true });
    document.addEventListener("pointerdown", highlights.onDocumentPointerDownCapture, true);

    dom.importFsBtn.addEventListener("click", view.toggleFullscreen);
    dom.readerFsBtn.addEventListener("click", view.toggleFullscreen);
    document.addEventListener("fullscreenchange", view.updateFullscreenIcons);
    document.addEventListener("webkitfullscreenchange", view.updateFullscreenIcons);

    dom.fileInput.addEventListener("change", library.onFilesSelected);

    const fileLabel = rootEl.querySelector('label[for="brFileInput"]');
    if (fileLabel) {
      fileLabel.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          dom.fileInput.click();
        }
      });
    }

    dom.sampleBtn.addEventListener("click", library.handleLoadSample);

    if (dom.copyPromptBtn) {
      dom.copyPromptBtn.addEventListener("click", library.handleCopyPrompt);
    }

    dom.togglePasteBtn.addEventListener("click", () => {
      if (dom.pasteDrawer.classList.contains("br-hidden")) {
        library.closeExportDrawer();
        dom.pasteDrawer.classList.remove("br-hidden");
        dom.togglePasteBtn.classList.add("is-active");
        dom.togglePasteBtn.setAttribute("aria-expanded", "true");
        if (App && App.history) {
          App.history.push("reader-paste", library.closePasteDrawer);
        }
        if (dom.pasteTitleInput) dom.pasteTitleInput.focus();
        else dom.pasteTextarea.focus();
      } else {
        library.closePasteDrawer();
      }
    });

    if (dom.cancelPasteBtn) {
      dom.cancelPasteBtn.addEventListener("click", library.closePasteDrawer);
    }

    if (dom.toggleExportBtn) {
      dom.toggleExportBtn.addEventListener("click", () => {
        if (!dom.exportDrawer) return;
        if (dom.exportDrawer.classList.contains("br-hidden")) {
          library.closePasteDrawer();
          library.populateExportScopeSelect();
          dom.exportDrawer.classList.remove("br-hidden");
          dom.toggleExportBtn.classList.add("is-active");
          dom.toggleExportBtn.setAttribute("aria-expanded", "true");
          if (App && App.history) {
            App.history.push("reader-export", library.closeExportDrawer);
          }
        } else {
          library.closeExportDrawer();
        }
      });
    }

    if (dom.cancelExportBtn) {
      dom.cancelExportBtn.addEventListener("click", library.closeExportDrawer);
    }

    if (dom.exportTranscriptBtn) {
      dom.exportTranscriptBtn.addEventListener("click", () => {
        library.handleExportTranscript(library.getSelectedExportScope());
      });
    }

    if (dom.exportHighlightsBtn) {
      dom.exportHighlightsBtn.addEventListener("click", () => {
        library.handleExportHighlights(library.getSelectedExportScope());
      });
    }

    if (dom.exportBothBtn) {
      dom.exportBothBtn.addEventListener("click", () => {
        library.handleExportBoth(library.getSelectedExportScope());
      });
    }

    dom.loadPastedBtn.addEventListener("click", library.handleSavePasted);

    if (dom.librarySearch) {
      dom.librarySearch.addEventListener("input", library.renderLibrary);
    }

    dom.langToggleBtn.addEventListener("pointerdown", view.onLangButtonActivate);
    dom.langToggleBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        view.onLangButtonActivate(e);
      }
    });

    dom.slideRocker.addEventListener("pointerdown", view.onRockerPointerDown);
    dom.slideRocker.addEventListener("pointermove", view.onRockerPointerMove);
    dom.slideRocker.addEventListener("pointerup", view.onRockerPointerUp);
    dom.slideRocker.addEventListener("pointercancel", view.onRockerPointerUp);

    window.addEventListener("resize", () => {
      handleOrientationEvaluate();
      requestAnimationFrame(view.fitTextToScreen);
    });

    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        handleOrientationEvaluate();
        requestAnimationFrame(view.fitTextToScreen);
      }, 120);
    });

    if (mobileLandscapeMQ) {
      if (typeof mobileLandscapeMQ.addEventListener === "function") {
        mobileLandscapeMQ.addEventListener("change", handleOrientationEvaluate);
      } else if (typeof mobileLandscapeMQ.addListener === "function") {
        mobileLandscapeMQ.addListener(handleOrientationEvaluate);
      }
    }

    window.addEventListener("keydown", (e) => {
      if (!state.isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (state.activePopoverHighlightId) {
          highlights.hideHighlightPopover();
        } else if (dom.pasteDrawer && !dom.pasteDrawer.classList.contains("br-hidden")) {
          library.closePasteDrawer();
        } else if (dom.exportDrawer && !dom.exportDrawer.classList.contains("br-hidden")) {
          library.closeExportDrawer();
        } else if (dom.readerShell && !dom.readerShell.classList.contains("br-hidden")) {
          openLibraryView("transcripts");
        } else {
          hideOverlay(true);
        }
        return;
      }

      if (dom.readerShell.classList.contains("br-hidden")) return;

      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        view.stepSentence(1);
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        view.stepSentence(-1);
      } else if (e.key === "t" || e.key === "T") {
        state.viewMode = state.viewMode === "en" ? "hi" : "en";
        view.renderReader();
        db.scheduleSaveProgress();
      } else if (e.key === "b" || e.key === "B") {
        state.viewMode = "both";
        view.renderReader();
        db.scheduleSaveProgress();
      }
    });
  }

  function init() {
    bindEvents();
    db.openDatabase()
      .then(() => Promise.all([library.refreshLibrary(), highlights.refreshHighlights()]))
      .catch((err) => {
        utils.showError(
          `Offline storage unavailable (${err.message}). Imported transcripts will stay open for this session only.`
        );
      })
      .finally(() => {
        // Check if device opened directly in mobile landscape
        handleOrientationEvaluate();
      });
  }

  Reader.app = {
    openTranscriptRecord,
    openLibraryView,
    showOverlay,
    hideOverlay
  };

  if (App) {
    App.reader = {
      open: () => showOverlay("manual"),
      close: () => hideOverlay(true),
      isOpen: () => state.isOpen
    };
  }

  init();
})(window.BilingualReader);
