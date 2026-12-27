((Reader) => {
  "use strict";

  if (!Reader || !Reader.rootEl) return;

  const { state, dom, constants, utils, db, parser } = Reader;

  let pendingDeleteHighlightId = null;
  let pendingDeleteHighlightTimer = null;

  function setLibraryTab(tab) {
    state.activeLibraryTab = tab === "highlights" ? "highlights" : "transcripts";
    const isHl = state.activeLibraryTab === "highlights";

    if (dom.tabTranscripts) {
      dom.tabTranscripts.classList.toggle("is-active", !isHl);
      dom.tabTranscripts.setAttribute("aria-selected", String(!isHl));
    }
    if (dom.tabHighlights) {
      dom.tabHighlights.classList.toggle("is-active", isHl);
      dom.tabHighlights.setAttribute("aria-selected", String(isHl));
    }
    if (dom.librarySection) dom.librarySection.classList.toggle("br-hidden", isHl);
    if (dom.highlightsSection) dom.highlightsSection.classList.toggle("br-hidden", !isHl);
    if (dom.highlightsActions) dom.highlightsActions.classList.toggle("br-hidden", !isHl);

    if (isHl) {
      renderHighlightsList();
    } else {
      state.highlightsFilterTranscriptId = null;
      state.highlightsFilterTitle = "";
      Reader.library.renderLibrary();
    }
  }

  function findTranscriptById(id) {
    if (!id) return null;
    if (id === constants.SAMPLE_ID) {
      const parsed = parser.parseBilingualTranscript(constants.SAMPLE_TRANSCRIPT);
      if (parsed.error) return null;
      return {
        id: constants.SAMPLE_ID,
        title: "Sample — A2UI",
        pairs: parsed.pairs,
        pairCount: parsed.pairs.length,
        currentIndex: 0,
        viewMode: "en"
      };
    }
    return state.libraryItems.find((item) => item.id === id) || null;
  }

  function clearHighlightsFilter() {
    state.highlightsFilterTranscriptId = null;
    state.highlightsFilterTitle = "";
    renderHighlightsList();
  }

  function refreshHighlights() {
    return db
      .getAllHighlights()
      .then((list) => {
        state.highlightsList = list;
        renderHighlightsList();
        if (state.isOpen && !dom.readerShell.classList.contains("br-hidden")) {
          renderEnglishTextWithHighlights();
        }
        return list;
      })
      .catch(() => {
        renderHighlightsList();
        return [];
      });
  }

  function renderHighlightsList() {
    if (!dom.highlightsCount || !dom.highlightsList) return;

    const isFilteredByTranscript = Boolean(state.highlightsFilterTranscriptId);
    const scopedHighlights = isFilteredByTranscript
      ? state.highlightsList.filter((hl) => hl.transcriptId === state.highlightsFilterTranscriptId)
      : state.highlightsList;

    if (dom.highlightsFilterBar) {
      dom.highlightsFilterBar.classList.toggle("br-hidden", !isFilteredByTranscript);
    }
    if (dom.highlightsFilterName && isFilteredByTranscript) {
      dom.highlightsFilterName.textContent = state.highlightsFilterTitle || "Untitled";
    }

    const total = scopedHighlights.length;
    dom.highlightsCount.textContent = String(total);

    if (dom.highlightsSearch) {
      dom.highlightsSearch.classList.toggle("br-hidden", total < 5);
    }

    dom.highlightsList.innerHTML = "";

    if (total === 0) {
      const empty = document.createElement("div");
      empty.className = "br-library-empty";
      empty.textContent = isFilteredByTranscript
        ? "No highlights for this transcript yet. Tap × above to view all highlights."
        : "No highlights yet. Open any transcript, press and hold (or drag) on an English word or phrase, then tap outside to save.";
      dom.highlightsList.appendChild(empty);
      return;
    }

    const q = dom.highlightsSearch ? dom.highlightsSearch.value.trim().toLowerCase() : "";
    const filtered = q
      ? scopedHighlights.filter((hl) => String(hl.text || "").toLowerCase().includes(q))
      : scopedHighlights;

    if (filtered.length === 0) {
      const noMatch = document.createElement("div");
      noMatch.className = "br-library-empty";
      noMatch.textContent = `No highlights match "${dom.highlightsSearch.value.trim()}".`;
      dom.highlightsList.appendChild(noMatch);
      return;
    }

    const transcriptIds = new Set(state.libraryItems.map((item) => item.id));
    transcriptIds.add(constants.SAMPLE_ID);

    filtered.forEach((hl) => {
      const isAvailable = Boolean(hl.transcriptId && transcriptIds.has(hl.transcriptId));
      const row = document.createElement("div");
      row.className = `br-highlight-item${isAvailable ? "" : " is-orphaned"}`;

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "br-highlight-open-btn";
      if (!isAvailable) {
        openBtn.disabled = true;
        openBtn.setAttribute("aria-label", `${hl.text} (source unavailable)`);
        openBtn.title = "Source transcript was deleted";
      } else {
        openBtn.setAttribute("aria-label", `Open highlight ${hl.text}`);
      }

      const phraseEl = document.createElement("span");
      phraseEl.className = "br-highlight-phrase";
      phraseEl.textContent = hl.text;

      openBtn.appendChild(phraseEl);
      if (isAvailable) {
        openBtn.addEventListener("click", () => {
          jumpToHighlight(hl);
        });
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      const isConfirming = pendingDeleteHighlightId === hl.id;
      delBtn.className = `br-library-del-btn${isConfirming ? " is-confirming" : ""}`;
      delBtn.setAttribute(
        "aria-label",
        isConfirming ? `Confirm delete highlight ${hl.text}` : `Delete highlight ${hl.text}`
      );
      delBtn.textContent = isConfirming ? "Delete?" : "×";

      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (pendingDeleteHighlightId !== hl.id) {
          pendingDeleteHighlightId = hl.id;
          clearTimeout(pendingDeleteHighlightTimer);
          pendingDeleteHighlightTimer = setTimeout(() => {
            pendingDeleteHighlightId = null;
            renderHighlightsList();
          }, 3000);
          renderHighlightsList();
          return;
        }
        clearTimeout(pendingDeleteHighlightTimer);
        pendingDeleteHighlightId = null;
        deleteHighlight(hl.id);
      });

      row.append(openBtn, delBtn);
      dom.highlightsList.appendChild(row);
    });
  }

  function jumpToHighlight(hl) {
    const targetRecord = findTranscriptById(hl.transcriptId);
    if (!targetRecord || !Array.isArray(targetRecord.pairs) || targetRecord.pairs.length === 0) {
      utils.showError("That transcript is no longer available.");
      return;
    }

    const targetIdx = Math.max(
      0,
      Math.min((hl.sentenceNumber || 1) - 1, targetRecord.pairs.length - 1)
    );
    const nextMode = targetRecord.viewMode === "both" ? "both" : "en";

    Reader.app.openTranscriptRecord(
      Object.assign({}, targetRecord, {
        currentIndex: targetIdx,
        viewMode: nextMode
      })
    );
  }

  function deleteHighlight(id) {
    if (!id) return;
    const finish = () => {
      state.highlightsList = state.highlightsList.filter((hl) => hl.id !== id);
      if (state.activePopoverHighlightId === id) {
        hideHighlightPopover();
      }
      renderHighlightsList();
      if (state.isOpen && !dom.readerShell.classList.contains("br-hidden")) {
        renderEnglishTextWithHighlights();
        utils.showReaderToast("Highlight deleted");
      }
    };

    if (!state.dbReady) {
      finish();
      return;
    }

    db.deleteHighlight(id)
      .then(finish)
      .catch((err) => {
        utils.showError(`Unable to delete highlight: ${err.message}`);
      });
  }

  function getHighlightsForCurrentSentence() {
    if (!state.pairs || state.pairs.length === 0) return [];
    const curSentenceNum = state.currentIndex + 1;
    const itemText = state.pairs[state.currentIndex].en || "";
    return state.highlightsList
      .filter((hl) => hl.transcriptId === state.activeTranscriptId && hl.sentenceNumber === curSentenceNum)
      .map((hl) => {
        if (
          typeof hl.start === "number" &&
          typeof hl.end === "number" &&
          hl.start >= 0 &&
          hl.end > hl.start &&
          hl.end <= itemText.length &&
          itemText.slice(hl.start, hl.end) === hl.text
        ) {
          return hl;
        }
        const fallbackIdx = hl.text ? itemText.indexOf(hl.text) : -1;
        if (fallbackIdx !== -1) {
          return Object.assign({}, hl, {
            start: fallbackIdx,
            end: fallbackIdx + hl.text.length
          });
        }
        return null;
      })
      .filter(Boolean);
  }

  function renderEnglishTextWithHighlights() {
    if (!state.pairs || state.pairs.length === 0 || !dom.enText) return;
    const text = state.pairs[state.currentIndex].en || "";
    const activeHighlights = getHighlightsForCurrentSentence();

    if (activeHighlights.length === 0) {
      dom.enText.textContent = text;
      return;
    }

    // Build non-overlapping boundaries so dom.enText.textContent ALWAYS equals `text`
    const pointSet = new Set([0, text.length]);
    activeHighlights.forEach((hl) => {
      pointSet.add(hl.start);
      pointSet.add(hl.end);
    });
    const points = Array.from(pointSet).sort((a, b) => a - b);

    const frag = document.createDocumentFragment();
    for (let i = 0; i < points.length - 1; i++) {
      const segStart = points[i];
      const segEnd = points[i + 1];
      if (segEnd <= segStart) continue;
      const chunk = text.slice(segStart, segEnd);

      // Find the newest highlight covering this segment
      let covering = null;
      for (let j = 0; j < activeHighlights.length; j++) {
        const hl = activeHighlights[j];
        if (hl.start <= segStart && hl.end >= segEnd) {
          covering = hl;
          break;
        }
      }

      if (covering) {
        const mark = document.createElement("mark");
        mark.className = `br-highlight-mark${state.activePopoverHighlightId === covering.id ? " is-selected" : ""}`;
        mark.dataset.hlId = covering.id;
        mark.textContent = chunk;
        mark.addEventListener("click", (e) => {
          const sel = window.getSelection ? window.getSelection() : null;
          if (sel && !sel.isCollapsed) return;
          e.stopPropagation();
          showHighlightPopover(covering, mark);
        });
        frag.appendChild(mark);
      } else {
        frag.appendChild(document.createTextNode(chunk));
      }
    }

    dom.enText.textContent = "";
    dom.enText.appendChild(frag);
  }

  function showHighlightPopover(hl, markEl) {
    if (!dom.hlPopover || !dom.hlPopoverText || !dom.readingPane || !markEl) return;
    state.activePopoverHighlightId = hl.id;
    dom.hlPopoverText.textContent = hl.text;

    dom.enText.querySelectorAll(".br-highlight-mark").forEach((el) => {
      el.classList.toggle("is-selected", el.dataset.hlId === hl.id);
    });

    dom.hlPopover.classList.remove("br-hidden");

    const paneRect = dom.readingPane.getBoundingClientRect();
    const markRect = markEl.getBoundingClientRect();
    const popRect = dom.hlPopover.getBoundingClientRect();

    let left = markRect.left - paneRect.left + markRect.width / 2 - popRect.width / 2;
    left = Math.max(12, Math.min(left, paneRect.width - popRect.width - 12));

    let top = markRect.top - paneRect.top - popRect.height - 8;
    if (top < 42) {
      top = markRect.bottom - paneRect.top + 8;
    }

    dom.hlPopover.style.left = `${Math.round(left)}px`;
    dom.hlPopover.style.top = `${Math.round(top)}px`;
  }

  function hideHighlightPopover() {
    state.activePopoverHighlightId = null;
    if (dom.hlPopover) dom.hlPopover.classList.add("br-hidden");
    if (dom.enText) {
      dom.enText.querySelectorAll(".br-highlight-mark.is-selected").forEach((el) => {
        el.classList.remove("is-selected");
      });
    }
  }

  function getSelectionOffsetsInElement(el) {
    if (!el || !window.getSelection) return null;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;

    const range = sel.getRangeAt(0);
    if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) {
      return null;
    }

    const preStart = document.createRange();
    preStart.selectNodeContents(el);
    preStart.setEnd(range.startContainer, range.startOffset);
    let start = preStart.toString().length;

    const preEnd = document.createRange();
    preEnd.selectNodeContents(el);
    preEnd.setEnd(range.endContainer, range.endOffset);
    let end = preEnd.toString().length;

    if (end < start) {
      const tmp = start;
      start = end;
      end = tmp;
    }

    const fullText = el.textContent || "";
    const rawSlice = fullText.slice(start, end);
    const leadingWs = rawSlice.length - rawSlice.trimStart().length;
    const trailingWs = rawSlice.length - rawSlice.trimEnd().length;
    start += leadingWs;
    end -= trailingWs;

    if (end <= start) return null;
    const trimmedText = fullText.slice(start, end);
    if (!trimmedText) return null;

    return { start, end, text: trimmedText };
  }

  function saveHighlight(data) {
    if (!data || !data.text) return;

    const isDuplicate = state.highlightsList.some(
      (hl) =>
        hl.transcriptId === data.transcriptId &&
        hl.sentenceNumber === data.sentenceNumber &&
        hl.start === data.start &&
        hl.end === data.end
    );

    if (isDuplicate) {
      utils.showReaderToast("Already highlighted");
      return;
    }

    const record = {
      id: utils.generateHighlightId(),
      transcriptId: data.transcriptId,
      transcriptTitle: data.transcriptTitle || "Untitled",
      sentenceNumber: data.sentenceNumber,
      text: data.text,
      start: data.start,
      end: data.end,
      createdAt: Date.now()
    };

    const afterSave = () => {
      state.highlightsList.unshift(record);
      renderHighlightsList();
      if (
        state.isOpen &&
        !dom.readerShell.classList.contains("br-hidden") &&
        state.activeTranscriptId === record.transcriptId &&
        state.currentIndex + 1 === record.sentenceNumber
      ) {
        renderEnglishTextWithHighlights();
      }
      const preview = record.text.length > 26 ? `${record.text.slice(0, 26)}…` : record.text;
      utils.showReaderToast(`Saved: "${preview}"`);
    };

    if (!state.dbReady) {
      afterSave();
      return;
    }

    db.putHighlight(record)
      .then(afterSave)
      .catch((err) => {
        utils.showReaderToast("Could not save highlight");
        console.error("Failed to save highlight:", err);
      });
  }

  function onSelectionChange() {
    if (!state.isOpen || dom.readerShell.classList.contains("br-hidden") || state.viewMode === "hi") {
      return;
    }
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed) {
      state.pendingSelection = null;
      return;
    }
    const offsets = getSelectionOffsetsInElement(dom.enText);
    if (offsets) {
      state.pendingSelection = {
        transcriptId: state.activeTranscriptId,
        transcriptTitle: state.activeTranscriptTitle || "Untitled",
        sentenceNumber: state.currentIndex + 1,
        sentenceIndex: state.currentIndex,
        start: offsets.start,
        end: offsets.end,
        text: offsets.text
      };
    }
  }

  function onDocumentPointerDownCapture(e) {
    if (!state.isOpen || dom.readerShell.classList.contains("br-hidden")) return;

    const target = e.target;
    const insidePopover = Boolean(dom.hlPopover && dom.hlPopover.contains(target));
    const insideMark = Boolean(target && target.closest && target.closest(".br-highlight-mark"));

    if (state.activePopoverHighlightId && !insidePopover && !insideMark) {
      hideHighlightPopover();
    }

    if (!state.pendingSelection) return;
    if (dom.enText && dom.enText.contains(target)) return;
    if (insidePopover) return;

    const toSave = state.pendingSelection;
    state.pendingSelection = null;

    if (
      toSave.transcriptId !== state.activeTranscriptId ||
      toSave.sentenceIndex !== state.currentIndex
    ) {
      return;
    }

    try {
      const sel = window.getSelection ? window.getSelection() : null;
      if (sel && !sel.isCollapsed) {
        sel.removeAllRanges();
      }
    } catch (err) {}

    saveHighlight(toSave);
  }

  Reader.highlights = {
    setLibraryTab,
    findTranscriptById,
    clearHighlightsFilter,
    refreshHighlights,
    renderHighlightsList,
    jumpToHighlight,
    deleteHighlight,
    getHighlightsForCurrentSentence,
    renderEnglishTextWithHighlights,
    showHighlightPopover,
    hideHighlightPopover,
    saveHighlight,
    onSelectionChange,
    onDocumentPointerDownCapture
  };
})(window.BilingualReader);
