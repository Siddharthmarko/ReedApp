((Reader) => {
  "use strict";

  if (!Reader || !Reader.rootEl) return;

  const App = window.PrinciplesApp;
  const { state, dom, constants, utils, db, parser } = Reader;

  let pendingDeleteId = null;
  let pendingDeleteTimer = null;
  let copyPromptTimer = null;

  function refreshLibrary() {
    return db
      .getAllTranscripts()
      .then((list) => {
        state.libraryItems = list;
        renderLibrary();
        populateExportScopeSelect();
        Reader.highlights.renderHighlightsList();
        return list;
      })
      .catch(() => {
        state.libraryItems = [];
        renderLibrary();
        populateExportScopeSelect();
        Reader.highlights.renderHighlightsList();
        return [];
      });
  }

  function renderLibrary() {
    if (!dom.librarySection || !dom.libraryList || !dom.libraryCount) return;

    const total = state.libraryItems.length;
    dom.libraryCount.textContent = String(total);

    if (total === 0) {
      dom.librarySection.classList.toggle("br-hidden", state.activeLibraryTab !== "transcripts");
      if (dom.librarySearch) dom.librarySearch.classList.add("br-hidden");
      dom.libraryList.innerHTML = "";
      const empty = document.createElement("div");
      empty.className = "br-library-empty";
      empty.textContent = "No transcripts yet. Use Import or Paste in the top bar.";
      dom.libraryList.appendChild(empty);
      return;
    }

    dom.librarySection.classList.toggle("br-hidden", state.activeLibraryTab !== "transcripts");
    if (dom.librarySearch) {
      dom.librarySearch.classList.toggle("br-hidden", total < 5);
    }

    const q = dom.librarySearch ? dom.librarySearch.value.trim().toLowerCase() : "";
    const filtered = q
      ? state.libraryItems.filter((item) => item.title.toLowerCase().includes(q))
      : state.libraryItems;

    dom.libraryList.innerHTML = "";

    if (filtered.length === 0) {
      const noMatch = document.createElement("div");
      noMatch.className = "br-library-empty";
      noMatch.textContent = `No transcripts match "${dom.librarySearch.value.trim()}".`;
      dom.libraryList.appendChild(noMatch);
      return;
    }

    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = `br-library-item${item.id === state.activeTranscriptId ? " is-active" : ""}`;

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "br-library-open-btn";
      openBtn.setAttribute("aria-label", `Open ${item.title}`);

      const nameEl = document.createElement("span");
      nameEl.className = "br-library-item-name";
      nameEl.textContent = item.title;

      const metaEl = document.createElement("span");
      metaEl.className = "br-library-item-meta";
      const safeIdx = Math.max(0, Math.min(item.currentIndex || 0, Math.max(0, item.pairCount - 1)));
      metaEl.textContent = `${utils.formatPairCounter(safeIdx, item.pairCount)} lines`;

      openBtn.append(nameEl, metaEl);
      openBtn.addEventListener("click", () => {
        Reader.app.openTranscriptRecord(item);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      const isConfirming = pendingDeleteId === item.id;
      delBtn.className = `br-library-del-btn${isConfirming ? " is-confirming" : ""}`;
      delBtn.setAttribute("aria-label", isConfirming ? `Confirm delete ${item.title}` : `Delete ${item.title}`);
      delBtn.textContent = isConfirming ? "Delete?" : "×";

      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (pendingDeleteId !== item.id) {
          pendingDeleteId = item.id;
          clearTimeout(pendingDeleteTimer);
          pendingDeleteTimer = setTimeout(() => {
            pendingDeleteId = null;
            renderLibrary();
          }, 3000);
          renderLibrary();
          return;
        }

        clearTimeout(pendingDeleteTimer);
        pendingDeleteId = null;
        deleteTranscript(item.id);
      });

      row.append(openBtn, delBtn);
      dom.libraryList.appendChild(row);
    });
  }

  function deleteTranscript(id) {
    const hasLinkedHighlights = state.highlightsList.some((hl) => hl.transcriptId === id);
    db.deleteTranscript(id)
      .then(() => {
        if (state.activeTranscriptId === id) {
          state.activeTranscriptId = null;
          state.activeTranscriptTitle = "";
          state.pairs = [];
          state.currentIndex = 0;
          db.setMeta(constants.META_LAST_ID, null).catch(() => {});
        }
        if (state.highlightsFilterTranscriptId === id) {
          state.highlightsFilterTranscriptId = null;
          state.highlightsFilterTitle = "";
        }
        return refreshLibrary();
      })
      .then(() => {
        if (hasLinkedHighlights) {
          utils.showStatus("Transcript removed. Its highlights were kept in the Highlights tab.");
        } else {
          utils.showStatus("Transcript removed from library.");
        }
      })
      .catch((err) => {
        utils.showError(`Unable to delete transcript: ${err.message}`);
      });
  }

  // Drawers (Paste & Export)
  function closePasteDrawer() {
    if (!dom.pasteDrawer || dom.pasteDrawer.classList.contains("br-hidden")) return;
    dom.pasteDrawer.classList.add("br-hidden");
    if (dom.togglePasteBtn) {
      dom.togglePasteBtn.classList.remove("is-active");
      dom.togglePasteBtn.setAttribute("aria-expanded", "false");
    }
    if (App && App.history) {
      App.history.pop("reader-paste");
    }
  }

  function closeExportDrawer() {
    if (!dom.exportDrawer || dom.exportDrawer.classList.contains("br-hidden")) return;
    dom.exportDrawer.classList.add("br-hidden");
    if (dom.toggleExportBtn) {
      dom.toggleExportBtn.classList.remove("is-active");
      dom.toggleExportBtn.setAttribute("aria-expanded", "false");
    }
    if (App && App.history) {
      App.history.pop("reader-export");
    }
  }

  function populateExportScopeSelect() {
    if (!dom.exportScopeSelect) return;
    const prevValue = dom.exportScopeSelect.value;
    dom.exportScopeSelect.innerHTML = "";

    const allOpt = document.createElement("option");
    allOpt.value = constants.EXPORT_SCOPE_ALL;
    allOpt.textContent = "All transcripts";
    dom.exportScopeSelect.appendChild(allOpt);

    state.libraryItems.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = item.title;
      dom.exportScopeSelect.appendChild(opt);
    });

    if (
      prevValue &&
      (prevValue === constants.EXPORT_SCOPE_ALL || state.libraryItems.some((i) => i.id === prevValue))
    ) {
      dom.exportScopeSelect.value = prevValue;
    } else if (state.activeTranscriptId && state.libraryItems.some((i) => i.id === state.activeTranscriptId)) {
      dom.exportScopeSelect.value = state.activeTranscriptId;
    } else {
      dom.exportScopeSelect.value = constants.EXPORT_SCOPE_ALL;
    }
  }

  function formatTranscriptPairsAsText(recordPairs) {
    return (recordPairs || [])
      .map((pair) => `English: ${pair.en}\n\nHindi: ${pair.hi}`)
      .join("\n\n\n");
  }

  function formatHighlightsAsJson(list) {
    const minimal = (list || []).map((hl) => ({
      title: hl.transcriptTitle || "Untitled",
      sentence: hl.sentenceNumber,
      highlight: hl.text
    }));
    return JSON.stringify(minimal, null, 2);
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function getSelectedExportScope() {
    if (!dom.exportScopeSelect) return constants.EXPORT_SCOPE_ALL;
    return dom.exportScopeSelect.value || constants.EXPORT_SCOPE_ALL;
  }

  function buildTranscriptExport(scopeId) {
    if (scopeId === constants.EXPORT_SCOPE_ALL) {
      if (state.libraryItems.length === 0) return null;
      if (state.libraryItems.length === 1) {
        const only = state.libraryItems[0];
        return {
          filename: `${utils.sanitizeFilename(only.title)}.txt`,
          content: formatTranscriptPairsAsText(only.pairs)
        };
      }
      const combined = state.libraryItems
        .map((item) => `=== ${item.title} ===\n\n${formatTranscriptPairsAsText(item.pairs)}`)
        .join("\n\n\n\n");
      return {
        filename: "all-transcripts.txt",
        content: combined
      };
    }

    const rec = state.libraryItems.find((item) => item.id === scopeId);
    if (!rec) return null;
    return {
      filename: `${utils.sanitizeFilename(rec.title)}.txt`,
      content: formatTranscriptPairsAsText(rec.pairs)
    };
  }

  function buildHighlightsExport(scopeId) {
    const matching =
      scopeId === constants.EXPORT_SCOPE_ALL
        ? state.highlightsList
        : state.highlightsList.filter((hl) => hl.transcriptId === scopeId);
    if (matching.length === 0) return null;

    if (scopeId === constants.EXPORT_SCOPE_ALL) {
      return {
        filename: "highlights.json",
        content: formatHighlightsAsJson(matching),
        count: matching.length
      };
    }

    const rec =
      state.libraryItems.find((item) => item.id === scopeId) ||
      (scopeId === constants.SAMPLE_ID ? { title: "Sample — A2UI" } : null);
    const baseName = rec ? utils.sanitizeFilename(rec.title) : "highlights";
    return {
      filename: `${baseName}-highlights.json`,
      content: formatHighlightsAsJson(matching),
      count: matching.length
    };
  }

  function handleExportTranscript(scopeId) {
    const payload = buildTranscriptExport(scopeId);
    if (!payload) {
      utils.showError("No saved transcripts available to export.");
      return false;
    }
    triggerDownload(payload.filename, payload.content, "text/plain;charset=utf-8");
    utils.showStatus(`Exported transcript: ${payload.filename}`);
    return true;
  }

  function handleExportHighlights(scopeId) {
    const payload = buildHighlightsExport(scopeId);
    if (!payload) {
      utils.showError(
        scopeId === constants.EXPORT_SCOPE_ALL
          ? "No highlights saved yet to export."
          : "No highlights found for this transcript."
      );
      return false;
    }
    triggerDownload(payload.filename, payload.content, "application/json;charset=utf-8");
    utils.showStatus(`Exported ${payload.count} highlight${payload.count === 1 ? "" : "s"}: ${payload.filename}`);
    return true;
  }

  function handleExportBoth(scopeId) {
    const trPayload = buildTranscriptExport(scopeId);
    const hlPayload = buildHighlightsExport(scopeId);

    if (!trPayload && !hlPayload) {
      utils.showError("Nothing to export yet.");
      return;
    }

    if (trPayload) {
      triggerDownload(trPayload.filename, trPayload.content, "text/plain;charset=utf-8");
    }

    if (hlPayload) {
      setTimeout(() => {
        triggerDownload(hlPayload.filename, hlPayload.content, "application/json;charset=utf-8");
      }, trPayload ? 220 : 0);
    }

    if (trPayload && hlPayload) {
      utils.showStatus(`Exported ${trPayload.filename} and ${hlPayload.filename}.`);
    } else if (trPayload) {
      utils.showStatus(`Exported ${trPayload.filename}. No highlights found for this selection.`);
    } else {
      utils.showStatus(`Exported ${hlPayload.filename}. No saved transcripts found.`);
    }
  }

  // Bulk File Import, Sample, Prompt Copy & Paste Save
  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e && e.target ? e.target.result : "");
      reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
      reader.readAsText(file);
    });
  }

  function onFilesSelected(event) {
    const target = event && event.target ? event.target : dom.fileInput;
    const files = target && target.files ? Array.from(target.files) : [];
    if (files.length === 0) return;

    utils.clearBanners();
    const baseTime = Date.now();
    const savedRecords = [];
    const failedMessages = [];

    Promise.all(
      files.map((file, idx) =>
        readFileAsText(file)
          .then((raw) => {
            const parsed = parser.parseBilingualTranscript(raw);
            if (parsed.error) {
              failedMessages.push(`${file.name}: ${parsed.error}`);
              return null;
            }
            const record = {
              id: utils.generateId(),
              title: utils.stripExtension(file.name),
              pairs: parsed.pairs,
              pairCount: parsed.pairs.length,
              currentIndex: 0,
              viewMode: "en",
              createdAt: baseTime + idx,
              updatedAt: baseTime + idx
            };
            if (!state.dbReady) {
              savedRecords.push(record);
              return record;
            }
            return db.putTranscript(record).then(() => {
              savedRecords.push(record);
              return record;
            });
          })
          .catch((err) => {
            failedMessages.push(`${file.name}: ${err.message}`);
            return null;
          })
      )
    )
      .then(() => {
        dom.fileInput.value = "";
        return refreshLibrary();
      })
      .then(() => {
        if (savedRecords.length > 0 && failedMessages.length === 0) {
          const label = savedRecords.length === 1 ? "transcript" : "transcripts";
          utils.showStatus(`Saved ${savedRecords.length} ${label} to your library. Tap to read.`);
        } else if (savedRecords.length > 0 && failedMessages.length > 0) {
          utils.showError(`Saved ${savedRecords.length}, skipped ${failedMessages.length}. ${failedMessages[0]}`);
        } else if (failedMessages.length > 0) {
          utils.showError(failedMessages[0]);
        }
      })
      .catch((err) => {
        dom.fileInput.value = "";
        utils.showError(`Import error: ${err.message}`);
      });
  }

  function handleCopyPrompt() {
    utils
      .copyTextToClipboard(constants.TRANSCRIPT_PROMPT)
      .then(() => {
        if (dom.copyPromptBtn) dom.copyPromptBtn.classList.add("is-copied");
        if (dom.copyPromptLabel) dom.copyPromptLabel.textContent = "Copied!";
        clearTimeout(copyPromptTimer);
        copyPromptTimer = setTimeout(() => {
          if (dom.copyPromptBtn) dom.copyPromptBtn.classList.remove("is-copied");
          if (dom.copyPromptLabel) dom.copyPromptLabel.textContent = "Copy Prompt";
        }, 1800);
        utils.showStatus("Prompt copied! Paste it in any AI chat with your transcript.");
      })
      .catch((err) => {
        utils.showError(`Could not copy prompt: ${err.message}`);
      });
  }

  function handleLoadSample(e) {
    if (e) e.preventDefault();
    const parsed = parser.parseBilingualTranscript(constants.SAMPLE_TRANSCRIPT);
    if (parsed.error) {
      utils.showError(parsed.error);
      return;
    }
    Reader.app.openTranscriptRecord({
      id: constants.SAMPLE_ID,
      title: "Sample — A2UI",
      pairs: parsed.pairs,
      pairCount: parsed.pairs.length,
      currentIndex: 0,
      viewMode: "en"
    });
  }

  function handleSavePasted() {
    const raw = dom.pasteTextarea.value;
    const parsed = parser.parseBilingualTranscript(raw);
    if (parsed.error) {
      utils.showError(parsed.error);
      return;
    }

    const rawTitle = dom.pasteTitleInput ? dom.pasteTitleInput.value.trim() : "";
    const now = Date.now();
    const fallbackTitle = `Transcript ${new Date(now).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric"
    })}`;

    const record = {
      id: utils.generateId(),
      title: rawTitle || fallbackTitle,
      pairs: parsed.pairs,
      pairCount: parsed.pairs.length,
      currentIndex: 0,
      viewMode: "en",
      createdAt: now,
      updatedAt: now
    };

    const done = state.dbReady ? db.putTranscript(record).then(() => refreshLibrary()) : Promise.resolve();
    done
      .then(() => {
        dom.pasteTextarea.value = "";
        if (dom.pasteTitleInput) dom.pasteTitleInput.value = "";
        closePasteDrawer();
        Reader.app.openTranscriptRecord(record);
      })
      .catch((err) => {
        utils.showError(`Could not save transcript: ${err.message}`);
      });
  }

  Reader.library = {
    refreshLibrary,
    renderLibrary,
    deleteTranscript,
    closePasteDrawer,
    closeExportDrawer,
    populateExportScopeSelect,
    getSelectedExportScope,
    handleExportTranscript,
    handleExportHighlights,
    handleExportBoth,
    onFilesSelected,
    handleCopyPrompt,
    handleLoadSample,
    handleSavePasted
  };
})(window.BilingualReader);
