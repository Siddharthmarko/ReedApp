((Reader) => {
  "use strict";

  if (!Reader || !Reader.rootEl) return;

  const { state, dom, utils, db } = Reader;

  // Fullscreen Toggle (with vendor prefixes)
  function getActiveFullscreenElement() {
    return (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      null
    );
  }

  function toggleFullscreen() {
    const root = document.documentElement;
    if (!getActiveFullscreenElement()) {
      const enterFn =
        root.requestFullscreen ||
        root.webkitRequestFullscreen ||
        root.mozRequestFullScreen ||
        root.msRequestFullscreen;
      if (enterFn) {
        try {
          const p = enterFn.call(root);
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (err) {}
      }
    } else {
      const exitFn =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.mozCancelFullScreen ||
        document.msExitFullscreen;
      if (exitFn) {
        try {
          const ep = exitFn.call(document);
          if (ep && typeof ep.catch === "function") ep.catch(() => {});
        } catch (err) {}
      }
    }
  }

  function updateFullscreenIcons() {
    const isFs = Boolean(getActiveFullscreenElement());
    if (isFs) {
      dom.iconFsEnter.classList.add("br-hidden");
      dom.iconFsExit.classList.remove("br-hidden");
    } else {
      dom.iconFsEnter.classList.remove("br-hidden");
      dom.iconFsExit.classList.add("br-hidden");
    }
    requestAnimationFrame(fitTextToScreen);
  }

  // Zero-Clipping Auto-Fit Typography
  function fitTextToScreen() {
    if (!state.isOpen || dom.readerShell.classList.contains("br-hidden")) return;

    const hudRect = dom.topHud.getBoundingClientRect();
    const trackRect = dom.progressTrack.getBoundingClientRect();
    const stageRect = dom.stageArea.getBoundingClientRect();

    const gapHeight = trackRect.top - hudRect.bottom - 10;
    const availableHeight = gapHeight > 30 ? gapHeight : stageRect.height - 8;
    if (availableHeight <= 30) return;

    const isPortrait = window.innerHeight > window.innerWidth;
    let fontSize = isPortrait ? 22 : 24;
    const minFontSize = 9;
    let padV = 14;
    let padH = 18;
    let stackGap = 12;

    dom.sentenceStack.style.gap = `${stackGap}px`;
    dom.cardEnglish.style.padding = `${padV}px ${padH}px`;
    dom.cardHindi.style.padding = `${padV}px ${padH}px`;
    dom.enText.style.lineHeight = "1.38";
    dom.hiText.style.lineHeight = "1.40";
    dom.enText.style.fontSize = `${fontSize}px`;
    dom.hiText.style.fontSize = `${fontSize - 1}px`;

    while (dom.sentenceStack.getBoundingClientRect().height > availableHeight && fontSize > minFontSize) {
      fontSize -= 0.5;

      if (fontSize <= 18) {
        padV = 9;
        padH = 14;
        stackGap = 8;
        dom.enText.style.lineHeight = "1.28";
        dom.hiText.style.lineHeight = "1.30";
      }
      if (fontSize <= 14) {
        padV = 6;
        padH = 12;
        stackGap = 6;
        dom.enText.style.lineHeight = "1.22";
        dom.hiText.style.lineHeight = "1.24";
      }
      if (fontSize <= 11) {
        padV = 4;
        padH = 10;
        stackGap = 4;
        dom.enText.style.lineHeight = "1.16";
        dom.hiText.style.lineHeight = "1.18";
      }

      dom.sentenceStack.style.gap = `${stackGap}px`;
      dom.cardEnglish.style.padding = `${padV}px ${padH}px`;
      dom.cardHindi.style.padding = `${padV}px ${padH}px`;
      dom.enText.style.fontSize = `${fontSize}px`;
      dom.hiText.style.fontSize = `${Math.max(minFontSize, fontSize - 0.5)}px`;
    }
  }

  // Render Sentence Pair & Progress
  function renderReader() {
    if (!state.pairs || state.pairs.length === 0) return;

    const total = state.pairs.length;
    const item = state.pairs[state.currentIndex];

    Reader.highlights.hideHighlightPopover();
    Reader.highlights.renderEnglishTextWithHighlights();
    dom.hiText.textContent = item.hi;
    dom.sentenceCounter.textContent = utils.formatPairCounter(state.currentIndex, total);
    if (dom.docTitle) dom.docTitle.textContent = state.activeTranscriptTitle || "";

    dom.progressFill.style.transform = `scaleX(${(state.currentIndex + 1) / total})`;
    dom.slideRocker.setAttribute("aria-valuemax", String(total));
    dom.slideRocker.setAttribute("aria-valuenow", String(state.currentIndex + 1));

    if (state.viewMode === "en") {
      dom.cardEnglish.classList.remove("br-hidden");
      dom.cardHindi.classList.add("br-hidden");
      dom.dotEn.classList.add("on-en");
      dom.dotHi.classList.remove("on-hi");
      dom.modeCodeText.textContent = "EN";
    } else if (state.viewMode === "hi") {
      dom.cardEnglish.classList.add("br-hidden");
      dom.cardHindi.classList.remove("br-hidden");
      dom.dotEn.classList.remove("on-en");
      dom.dotHi.classList.add("on-hi");
      dom.modeCodeText.textContent = "HI";
    } else {
      dom.cardEnglish.classList.remove("br-hidden");
      dom.cardHindi.classList.remove("br-hidden");
      dom.dotEn.classList.add("on-en");
      dom.dotHi.classList.add("on-hi");
      dom.modeCodeText.textContent = "BOTH";
    }

    dom.langToggleBtn.setAttribute("data-mode", state.viewMode);
    requestAnimationFrame(fitTextToScreen);
  }

  function stepSentence(delta) {
    if (!state.pairs || state.pairs.length === 0) return;
    const nextIdx = state.currentIndex + delta;
    if (nextIdx >= 0 && nextIdx < state.pairs.length) {
      state.currentIndex = nextIdx;
      renderReader();
      db.scheduleSaveProgress();
      if (navigator.vibrate) {
        try {
          navigator.vibrate(8);
        } catch (err) {}
      }
    }
  }

  // Single-tap (EN <-> HI) & double-tap (BOTH)
  let tapTimer = null;
  const DOUBLE_TAP_WINDOW_MS = 260;

  function onLangButtonActivate(e) {
    e.preventDefault();
    dom.langToggleBtn.classList.add("is-pressed");
    setTimeout(() => dom.langToggleBtn.classList.remove("is-pressed"), 80);

    if (tapTimer !== null) {
      clearTimeout(tapTimer);
      tapTimer = null;
      state.viewMode = "both";
      renderReader();
      db.scheduleSaveProgress();
      if (navigator.vibrate) {
        try {
          navigator.vibrate([10, 25, 10]);
        } catch (err) {}
      }
    } else {
      tapTimer = setTimeout(() => {
        tapTimer = null;
        state.viewMode = state.viewMode === "en" ? "hi" : "en";
        renderReader();
        db.scheduleSaveProgress();
        if (navigator.vibrate) {
          try {
            navigator.vibrate(10);
          } catch (err) {}
        }
      }, DOUBLE_TAP_WINDOW_MS);
    }
  }

  // Vertical Slide-Rocker
  let isDragging = false;
  let dragStartY = 0;
  let stepTriggered = false;
  const DRAG_THRESHOLD_PX = 14;

  function onRockerPointerDown(e) {
    e.preventDefault();
    isDragging = true;
    stepTriggered = false;
    dragStartY = e.clientY;
    dom.rockerThumb.classList.add("is-dragging");
    if (dom.slideRocker.setPointerCapture) {
      try {
        dom.slideRocker.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
  }

  function onRockerPointerMove(e) {
    if (!isDragging) return;
    const dy = e.clientY - dragStartY;
    const maxTravel = Math.max(10, Math.floor(dom.slideRocker.clientHeight * 0.24));
    const clampedDy = Math.max(-maxTravel, Math.min(maxTravel, dy));

    dom.rockerThumb.style.transform = `translate3d(-50%, calc(-50% + ${clampedDy}px), 0)`;

    if (!stepTriggered) {
      if (dy < -DRAG_THRESHOLD_PX) {
        stepTriggered = true;
        stepSentence(1);
      } else if (dy > DRAG_THRESHOLD_PX) {
        stepTriggered = true;
        stepSentence(-1);
      }
    }
  }

  function onRockerPointerUp(e) {
    if (!isDragging) return;
    const dy = e.clientY - dragStartY;

    if (!stepTriggered && Math.abs(dy) < 8) {
      const rect = dom.slideRocker.getBoundingClientRect();
      if (e.clientY - rect.top < rect.height / 2) {
        dom.rockerThumb.style.transform = "translate3d(-50%, calc(-50% - 9px), 0)";
        stepSentence(1);
      } else {
        dom.rockerThumb.style.transform = "translate3d(-50%, calc(-50% + 9px), 0)";
        stepSentence(-1);
      }
    }

    isDragging = false;
    stepTriggered = false;
    dom.rockerThumb.classList.remove("is-dragging");
    requestAnimationFrame(() => {
      dom.rockerThumb.style.transform = "translate3d(-50%, -50%, 0)";
    });

    if (dom.slideRocker.releasePointerCapture) {
      try {
        dom.slideRocker.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  }

  Reader.view = {
    toggleFullscreen,
    updateFullscreenIcons,
    fitTextToScreen,
    renderReader,
    stepSentence,
    onLangButtonActivate,
    onRockerPointerDown,
    onRockerPointerMove,
    onRockerPointerUp
  };
})(window.BilingualReader);
