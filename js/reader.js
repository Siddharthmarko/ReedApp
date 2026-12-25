window.PrinciplesApp = window.PrinciplesApp || {};

((App) => {
  "use strict";

  const DB_NAME = "bilingual_sketchbook_db";
  const DB_VERSION = 1;
  const STORE_TRANSCRIPTS = "transcripts";
  const STORE_META = "meta";
  const META_LAST_ID = "lastTranscriptId";

  const TRANSCRIPT_PROMPT = [
    "Format this text file. Don't make paragraphs too long. Use proper punctuation.",
    "Task: Create a Complete Bilingual English-to-Hinglish Subtitle Transcript",
    "I am attaching a full YouTube subtitle transcript in a \".txt\" file. Your job is to convert the entire transcript from start to finish into a clean, sentence-by-sentence bilingual study file without summarizing, skipping, or cutting anything.",
    "Follow these exact rules:",
    "Preserve the Full Transcript",
    "Include every single sentence and idea from beginning to end in the original sequence.",
    "Clean up broken subtitle line breaks so each item is a complete, natural spoken sentence (1 to 2 lines max).",
    "Do not summarize, paraphrase, or leave out any part of the video.",
    "Use \"Mirrored Hinglish\" (1-to-1 Structural Match)",
    "Directly below each English sentence, write its casual, everyday Hinglish translation.",
    "Mirror the exact clause order and sentence flow of the English original so I can easily imagine and map the English words while reading the Hinglish. Do not rearrange the sentence into formal or textbook Hindi grammar.",
    "Keep key English anchor words (nouns, verbs, adjectives, and common phrases) intact inside the Hinglish sentence, just like people naturally speak in casual urban Indian Hinglish.",
    "Spacing, Labeling, and Formatting Rules",
    "Add the label English:  directly at the start of every English sentence/paragraph, and Hindi:  directly at the start of every Hinglish sentence/paragraph.",
    "Put a blank line (one full empty space) between the English sentence and its Hinglish translation.",
    "Put two blank lines between one English-Hinglish pair and the next English sentence so every pair is visually separated and easy to scan.",
    "Do not use bullet points or numbering."
  ].join("\n");

  const SAMPLE_TRANSCRIPT = [
    "English: Google just released A2UI, which is a new open-source protocol that lets AI agents answer you with a real interface instead of just a bunch of text.",
    "",
    "Hindi: Google ne abhi A2UI release kiya hai, jo ek naya open-source protocol hai jo AI agents ko allow karta hai aapko ek real interface ke saath answer karne ke liye instead of sirf bahut saare text ke.",
    "",
    "",
    "English: So right now, when an agent needs you to pick a date or compare a few options or confirm an action, it writes those choices out in a chat message and waits for you to type your answer back.",
    "",
    "Hindi: Toh abhi ke liye, jab ek agent ko zaroorat hoti hai ki aap ek date pick karein ya kuch options compare karein ya ek action confirm karein, toh woh un choices ko ek chat message mein likh deta hai aur wait karta hai aapke apna answer wapas type karne ka.",
    "",
    "",
    "English: But with A2UI, the agent sends your app a description of a card, a form, or a set of buttons, and your app draws it with its own native components, whether that's React in the browser, SwiftUI on the iPhone, or Flutter or Kotlin for Android.",
    "",
    "Hindi: Lekin A2UI ke saath, agent aapki app ko ek card, ek form, ya buttons ke ek set ka description bhejta hai, aur aapki app usse apne khud ke native components ke saath draw karti hai, chahe woh browser mein React ho, iPhone par SwiftUI ho, ya Android ke liye Flutter ya Kotlin ho.",
    "",
    "",
    "English: And if you're building agents into your product, this is a pretty big deal because your users can just click through interactive UI components instead of typing answers back and forth with a chatbot.",
    "",
    "Hindi: Aur agar aap apne product mein agents build kar rahe hain, toh yeh ek kaafi big deal hai kyunki aapke users bas interactive UI components par click kar sakte hain instead of ek chatbot ke saath baar-baar answers type karne ke.",
    "",
    "",
    "English: So in today's video, we're going to take a look at A2UI, see how it works, and then I'll show you how I used A2UI to build a cross-platform incident manager app that helps me handle application and infrastructure incidents in real time.",
    "",
    "Hindi: Toh aaj ki video mein, hum A2UI par ek nazar daalenge, dekhenge ki yeh kaise work karta hai, aur phir main aapko dikhaunga ki maine A2UI ko kaise use kiya ek cross-platform incident manager app build karne ke liye jo mujhe real time mein application aur infrastructure incidents handle karne mein help karta hai.",
    "",
    "",
    "English: It's going to be a lot of fun, so let's dive into it.",
    "",
    "Hindi: Yeh bahut fun hone wala hai, toh chaliye ismein dive karte hain."
  ].join("\n");

  const rootEl = document.getElementById("bilingualReaderRoot");
  if (!rootEl) return;

  const dom = {
    dockReaderBtn: document.getElementById("dockReaderBtn"),
    importScreen: document.getElementById("brImportScreen"),
    readerShell: document.getElementById("brReaderShell"),
    importBackBtn: document.getElementById("brImportBackBtn"),
    importFsBtn: document.getElementById("brImportFsBtn"),
    readerBackBtn: document.getElementById("brReaderBackBtn"),
    readerFsBtn: document.getElementById("brReaderFsBtn"),
    iconFsEnter: document.getElementById("brIconFsEnter"),
    iconFsExit: document.getElementById("brIconFsExit"),
    fileInput: document.getElementById("brFileInput"),
    sampleBtn: document.getElementById("brSampleBtn"),
    copyPromptBtn: document.getElementById("brCopyPromptBtn"),
    copyPromptLabel: document.getElementById("brCopyPromptLabel"),
    togglePasteBtn: document.getElementById("brTogglePasteBtn"),
    cancelPasteBtn: document.getElementById("brCancelPasteBtn"),
    pasteDrawer: document.getElementById("brPasteDrawer"),
    pasteTitleInput: document.getElementById("brPasteTitleInput"),
    pasteTextarea: document.getElementById("brPasteTextarea"),
    loadPastedBtn: document.getElementById("brLoadPastedBtn"),
    errorBanner: document.getElementById("brErrorBanner"),
    statusBanner: document.getElementById("brStatusBanner"),
    librarySection: document.getElementById("brLibrarySection"),
    libraryCount: document.getElementById("brLibraryCount"),
    librarySearch: document.getElementById("brLibrarySearch"),
    libraryList: document.getElementById("brLibraryList"),
    changeFileBtn: document.getElementById("brChangeFileBtn"),
    topHud: rootEl.querySelector(".br-top-hud"),
    progressTrack: rootEl.querySelector(".br-progress-track"),
    stageArea: document.getElementById("brStageArea"),
    sentenceStack: document.getElementById("brSentenceStack"),
    cardEnglish: document.getElementById("brCardEnglish"),
    cardHindi: document.getElementById("brCardHindi"),
    enText: document.getElementById("brEnText"),
    hiText: document.getElementById("brHiText"),
    sentenceCounter: document.getElementById("brSentenceCounter"),
    docTitle: document.getElementById("brDocTitle"),
    dotEn: document.getElementById("brDotEn"),
    dotHi: document.getElementById("brDotHi"),
    modeCodeText: document.getElementById("brModeCodeText"),
    progressFill: document.getElementById("brProgressFill"),
    langToggleBtn: document.getElementById("brLangToggleBtn"),
    slideRocker: document.getElementById("brSlideRocker"),
    rockerThumb: document.getElementById("brRockerThumb")
  };

  let dbPromise = null;
  let dbReady = false;
  let libraryItems = [];
  let activeTranscriptId = null;
  let activeTranscriptTitle = "";
  let pairs = [];
  let currentIndex = 0;
  let viewMode = "en"; // 'en' | 'hi' | 'both'
  let pendingDeleteId = null;
  let pendingDeleteTimer = null;
  let saveProgressTimer = null;
  let copyPromptTimer = null;

  // Overlay & rotation state
  let isOpen = false;
  let openSource = null; // 'auto' | 'manual'
  let userDismissedInLandscape = false;

  const mobileLandscapeMQ = window.matchMedia
    ? window.matchMedia("(orientation: landscape) and (max-height: 560px) and (max-width: 960px)")
    : null;

  function isMobileLandscape() {
    if (mobileLandscapeMQ) {
      return mobileLandscapeMQ.matches;
    }
    return window.innerWidth > window.innerHeight && window.innerHeight <= 560 && window.innerWidth <= 960;
  }

  function generateId() {
    return `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function stripExtension(filename) {
    return String(filename || "Untitled").replace(/\.[^.]+$/, "").trim() || "Untitled";
  }

  function showError(msg) {
    if (dom.statusBanner) dom.statusBanner.classList.add("br-hidden");
    if (dom.errorBanner) {
      dom.errorBanner.textContent = msg;
      dom.errorBanner.classList.remove("br-hidden");
    }
  }

  function showStatus(msg) {
    if (dom.errorBanner) dom.errorBanner.classList.add("br-hidden");
    if (dom.statusBanner) {
      dom.statusBanner.textContent = msg;
      dom.statusBanner.classList.remove("br-hidden");
    }
  }

  function clearBanners() {
    if (dom.errorBanner) dom.errorBanner.classList.add("br-hidden");
    if (dom.statusBanner) dom.statusBanner.classList.add("br-hidden");
  }

  // ==========================================================================
  // 1. INDEXEDDB STORAGE (OFFLINE BULK TRANSCRIPT LIBRARY)
  // ==========================================================================
  function openDatabase() {
    if (dbPromise) return dbPromise;

    if (!window.indexedDB) {
      return Promise.reject(new Error("IndexedDB is not supported in this browser."));
    }

    dbPromise = new Promise((resolve, reject) => {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_TRANSCRIPTS)) {
          const store = db.createObjectStore(STORE_TRANSCRIPTS, { keyPath: "id" });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: "key" });
        }
      };

      req.onsuccess = (event) => {
        dbReady = true;
        resolve(event.target.result);
      };

      req.onerror = () => {
        reject(req.error || new Error("Unable to open IndexedDB."));
      };
    });

    return dbPromise;
  }

  function dbGetAllTranscripts() {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_TRANSCRIPTS, "readonly");
          const store = tx.objectStore(STORE_TRANSCRIPTS);
          const req = store.getAll();
          req.onsuccess = () => {
            const list = Array.isArray(req.result) ? req.result : [];
            list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
            resolve(list);
          };
          req.onerror = () => reject(req.error);
        })
    );
  }

  function dbPutTranscript(record) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_TRANSCRIPTS, "readwrite");
          const store = tx.objectStore(STORE_TRANSCRIPTS);
          const req = store.put(record);
          req.onsuccess = () => resolve(record);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function dbGetTranscript(id) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_TRANSCRIPTS, "readonly");
          const store = tx.objectStore(STORE_TRANSCRIPTS);
          const req = store.get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function dbDeleteTranscript(id) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_TRANSCRIPTS, "readwrite");
          const store = tx.objectStore(STORE_TRANSCRIPTS);
          const req = store.delete(id);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        })
    );
  }

  function dbGetMeta(key) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_META, "readonly");
          const store = tx.objectStore(STORE_META);
          const req = store.get(key);
          req.onsuccess = () => resolve(req.result ? req.result.value : null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function dbSetMeta(key, value) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(STORE_META, "readwrite");
          const store = tx.objectStore(STORE_META);
          const req = store.put({ key, value });
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        })
    );
  }

  function refreshLibrary() {
    return dbGetAllTranscripts()
      .then((list) => {
        libraryItems = list;
        renderLibrary();
        return list;
      })
      .catch(() => {
        libraryItems = [];
        renderLibrary();
        return [];
      });
  }

  function scheduleSaveProgress() {
    if (!dbReady || !activeTranscriptId) return;
    clearTimeout(saveProgressTimer);
    saveProgressTimer = setTimeout(() => {
      const targetId = activeTranscriptId;
      const targetIdx = currentIndex;
      const targetMode = viewMode;
      dbGetTranscript(targetId)
        .then((existing) => {
          if (!existing) return null;
          existing.currentIndex = targetIdx;
          existing.viewMode = targetMode;
          existing.updatedAt = Date.now();
          return dbPutTranscript(existing).then(() => {
            const cached = libraryItems.find((item) => item.id === targetId);
            if (cached) {
              cached.currentIndex = targetIdx;
              cached.viewMode = targetMode;
              cached.updatedAt = existing.updatedAt;
            }
          });
        })
        .catch(() => {});
    }, 180);
  }

  // ==========================================================================
  // 2. BILINGUAL .TXT PARSER (EXISTING ENGLISH: & HINDI: FORMAT)
  // ==========================================================================
  function parseBilingualTranscript(rawText) {
    if (!rawText || typeof rawText !== "string") {
      return { error: "The file is empty. Please choose a valid bilingual .txt file." };
    }

    const cleaned = rawText
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .trim();

    if (!cleaned) {
      return { error: "The file is empty. Please choose a valid bilingual .txt file." };
    }

    const lines = cleaned.split("\n");
    const resultPairs = [];
    let enBuffer = [];
    let hiBuffer = [];
    let activeSide = null;

    function flushCurrentPair() {
      if (enBuffer.length > 0 && hiBuffer.length > 0) {
        resultPairs.push({
          en: enBuffer.join(" ").trim(),
          hi: hiBuffer.join(" ").trim()
        });
      }
      enBuffer = [];
      hiBuffer = [];
      activeSide = null;
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (/^English\s*:/i.test(line)) {
        if (enBuffer.length > 0 && hiBuffer.length > 0) {
          flushCurrentPair();
        } else if (enBuffer.length > 0 && hiBuffer.length === 0) {
          return {
            error: 'Format mismatch: Found two "English:" lines in a row without a "Hindi:" translation between them.'
          };
        }
        activeSide = "en";
        const enPart = line.replace(/^English\s*:\s*/i, "").trim();
        if (enPart) enBuffer.push(enPart);
      } else if (/^Hindi\s*:/i.test(line)) {
        if (enBuffer.length === 0) {
          return {
            error: 'Format mismatch: Found a "Hindi:" line without a preceding "English:" line.'
          };
        }
        activeSide = "hi";
        const hiPart = line.replace(/^Hindi\s*:\s*/i, "").trim();
        if (hiPart) hiBuffer.push(hiPart);
      } else {
        if (activeSide === "en") {
          enBuffer.push(line);
        } else if (activeSide === "hi") {
          hiBuffer.push(line);
        }
      }
    }

    if (enBuffer.length > 0 && hiBuffer.length > 0) {
      flushCurrentPair();
    } else if (enBuffer.length > 0 || hiBuffer.length > 0) {
      return {
        error: 'Format mismatch: The final entry is missing its matching "Hindi:" or "English:" line.'
      };
    }

    if (resultPairs.length === 0) {
      return {
        error: 'No valid "English:" and "Hindi:" pairs found. Please check your file format.'
      };
    }

    return { pairs: resultPairs };
  }

  // ==========================================================================
  // 3. LIBRARY RENDERING & SWITCHING
  // ==========================================================================
  function formatPairCounter(index, total) {
    const padLen = Math.max(2, String(total).length);
    const curLabel = String(Math.min(index + 1, total)).padStart(padLen, "0");
    const totLabel = String(total).padStart(padLen, "0");
    return `${curLabel} / ${totLabel}`;
  }

  function renderLibrary() {
    if (!dom.librarySection || !dom.libraryList || !dom.libraryCount) return;

    const total = libraryItems.length;
    dom.libraryCount.textContent = String(total);

    if (total === 0) {
      dom.librarySection.classList.remove("br-hidden");
      if (dom.librarySearch) dom.librarySearch.classList.add("br-hidden");
      dom.libraryList.innerHTML = "";
      const empty = document.createElement("div");
      empty.className = "br-library-empty";
      empty.textContent = "No transcripts yet. Use Import or Paste in the top bar.";
      dom.libraryList.appendChild(empty);
      return;
    }

    dom.librarySection.classList.remove("br-hidden");
    if (dom.librarySearch) {
      dom.librarySearch.classList.toggle("br-hidden", total < 5);
    }

    const q = dom.librarySearch ? dom.librarySearch.value.trim().toLowerCase() : "";
    const filtered = q
      ? libraryItems.filter((item) => item.title.toLowerCase().includes(q))
      : libraryItems;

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
      row.className = `br-library-item${item.id === activeTranscriptId ? " is-active" : ""}`;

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
      metaEl.textContent = `${formatPairCounter(safeIdx, item.pairCount)} lines`;

      openBtn.append(nameEl, metaEl);
      openBtn.addEventListener("click", () => {
        openTranscriptRecord(item);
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
    dbDeleteTranscript(id)
      .then(() => {
        if (activeTranscriptId === id) {
          activeTranscriptId = null;
          activeTranscriptTitle = "";
          pairs = [];
          currentIndex = 0;
          dbSetMeta(META_LAST_ID, null).catch(() => {});
        }
        return refreshLibrary();
      })
      .then(() => {
        showStatus("Transcript removed from library.");
      })
      .catch((err) => {
        showError(`Unable to delete transcript: ${err.message}`);
      });
  }

  function openTranscriptRecord(record) {
    if (!record || !Array.isArray(record.pairs) || record.pairs.length === 0) {
      showError("This transcript has no readable sentence pairs.");
      return;
    }

    activeTranscriptId = record.id || null;
    activeTranscriptTitle = record.title || "";
    pairs = record.pairs;
    currentIndex = Math.max(0, Math.min(record.currentIndex || 0, pairs.length - 1));
    viewMode = record.viewMode === "hi" || record.viewMode === "both" ? record.viewMode : "en";

    if (activeTranscriptId && dbReady) {
      dbSetMeta(META_LAST_ID, activeTranscriptId).catch(() => {});
    }

    clearBanners();
    dom.importScreen.classList.add("br-hidden");
    dom.readerShell.classList.remove("br-hidden");
    renderReader();
  }

  function openLibraryView() {
    clearTimeout(saveProgressTimer);
    if (activeTranscriptId && dbReady) {
      dbGetTranscript(activeTranscriptId)
        .then((existing) => {
          if (!existing) return null;
          existing.currentIndex = currentIndex;
          existing.viewMode = viewMode;
          existing.updatedAt = Date.now();
          return dbPutTranscript(existing);
        })
        .then(() => refreshLibrary())
        .catch(() => refreshLibrary());
    } else {
      refreshLibrary();
    }

    dom.readerShell.classList.add("br-hidden");
    clearBanners();
    dom.importScreen.classList.remove("br-hidden");
  }

  // ==========================================================================
  // 4. OVERLAY SHOW / HIDE & ROTATION AUTO-SWITCH
  // ==========================================================================
  function closePasteDrawer() {
    if (!dom.pasteDrawer || dom.pasteDrawer.classList.contains("br-hidden")) return;
    dom.pasteDrawer.classList.add("br-hidden");
    if (dom.togglePasteBtn) {
      dom.togglePasteBtn.classList.remove("is-active");
      dom.togglePasteBtn.setAttribute("aria-expanded", "false");
    }
    if (App.history) {
      App.history.pop("reader-paste");
    }
  }

  function showOverlay(source) {
    if (!isOpen) {
      isOpen = true;
      openSource = source || "manual";
      rootEl.classList.remove("br-hidden");
      document.body.classList.add("reader-open");
      if (App.ui && App.ui.setThemeColor) {
        App.ui.setThemeColor("#F7F4EB");
      }
      if (App.history) {
        App.history.push("reader", () => hideOverlay(true));
      }
    } else if (source === "manual") {
      openSource = "manual";
    }

    // If reading mode is already active in this session, keep it visible
    if (pairs.length > 0 && !dom.readerShell.classList.contains("br-hidden")) {
      requestAnimationFrame(fitTextToScreen);
      return;
    }

    // Otherwise open on the Sketchbook menu / transcript library screen
    dom.readerShell.classList.add("br-hidden");
    dom.importScreen.classList.remove("br-hidden");
    refreshLibrary();
  }

  function hideOverlay(fromUserAction) {
    if (!isOpen) return;
    if (fromUserAction && isMobileLandscape()) {
      userDismissedInLandscape = true;
    }
    if (activeTranscriptId && dbReady) {
      scheduleSaveProgress();
    }
    isOpen = false;
    openSource = null;
    if (dom.pasteDrawer && !dom.pasteDrawer.classList.contains("br-hidden")) {
      dom.pasteDrawer.classList.add("br-hidden");
    }
    if (dom.togglePasteBtn) {
      dom.togglePasteBtn.classList.remove("is-active");
      dom.togglePasteBtn.setAttribute("aria-expanded", "false");
    }
    rootEl.classList.add("br-hidden");
    document.body.classList.remove("reader-open");
    if (App.ui && App.ui.setThemeColor) {
      App.ui.setThemeColor("#F7F6F3");
    }
    if (App.history) {
      App.history.pop("reader");
    }
  }

  function handleOrientationEvaluate() {
    const mobileLand = isMobileLandscape();
    if (mobileLand) {
      if (!isOpen && !userDismissedInLandscape) {
        showOverlay("auto");
      } else if (isOpen) {
        requestAnimationFrame(fitTextToScreen);
      }
    } else {
      // Back in portrait (or large desktop viewport)
      userDismissedInLandscape = false;
      if (isOpen && openSource === "auto") {
        hideOverlay(false);
      } else if (isOpen) {
        requestAnimationFrame(fitTextToScreen);
      }
    }
  }

  // ==========================================================================
  // 5. BULK FILE IMPORT, SAMPLE & PASTE HANDLERS
  // ==========================================================================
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

    clearBanners();
    const baseTime = Date.now();
    const savedRecords = [];
    const failedMessages = [];

    Promise.all(
      files.map((file, idx) =>
        readFileAsText(file)
          .then((raw) => {
            const parsed = parseBilingualTranscript(raw);
            if (parsed.error) {
              failedMessages.push(`${file.name}: ${parsed.error}`);
              return null;
            }
            const record = {
              id: generateId(),
              title: stripExtension(file.name),
              pairs: parsed.pairs,
              pairCount: parsed.pairs.length,
              currentIndex: 0,
              viewMode: "en",
              createdAt: baseTime + idx,
              updatedAt: baseTime + idx
            };
            if (!dbReady) {
              savedRecords.push(record);
              return record;
            }
            return dbPutTranscript(record).then(() => {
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
          showStatus(`Saved ${savedRecords.length} ${label} to your library. Tap to read.`);
        } else if (savedRecords.length > 0 && failedMessages.length > 0) {
          showError(`Saved ${savedRecords.length}, skipped ${failedMessages.length}. ${failedMessages[0]}`);
        } else if (failedMessages.length > 0) {
          showError(failedMessages[0]);
        }
      })
      .catch((err) => {
        dom.fileInput.value = "";
        showError(`Import error: ${err.message}`);
      });
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
    }
    return fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        ta.style.top = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("Clipboard copy was blocked."));
      } catch (err) {
        reject(err);
      }
    });
  }

  function handleCopyPrompt() {
    copyTextToClipboard(TRANSCRIPT_PROMPT)
      .then(() => {
        if (dom.copyPromptBtn) dom.copyPromptBtn.classList.add("is-copied");
        if (dom.copyPromptLabel) dom.copyPromptLabel.textContent = "Copied!";
        clearTimeout(copyPromptTimer);
        copyPromptTimer = setTimeout(() => {
          if (dom.copyPromptBtn) dom.copyPromptBtn.classList.remove("is-copied");
          if (dom.copyPromptLabel) dom.copyPromptLabel.textContent = "Copy Prompt";
        }, 1800);
        showStatus("Prompt copied! Paste it in any AI chat with your transcript.");
      })
      .catch((err) => {
        showError(`Could not copy prompt: ${err.message}`);
      });
  }

  function handleLoadSample(e) {
    if (e) e.preventDefault();
    const parsed = parseBilingualTranscript(SAMPLE_TRANSCRIPT);
    if (parsed.error) {
      showError(parsed.error);
      return;
    }
    openTranscriptRecord({
      id: null,
      title: "Sample — A2UI",
      pairs: parsed.pairs,
      pairCount: parsed.pairs.length,
      currentIndex: 0,
      viewMode: "en"
    });
  }

  function handleSavePasted() {
    const raw = dom.pasteTextarea.value;
    const parsed = parseBilingualTranscript(raw);
    if (parsed.error) {
      showError(parsed.error);
      return;
    }

    const rawTitle = dom.pasteTitleInput ? dom.pasteTitleInput.value.trim() : "";
    const now = Date.now();
    const fallbackTitle = `Transcript ${new Date(now).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric"
    })}`;

    const record = {
      id: generateId(),
      title: rawTitle || fallbackTitle,
      pairs: parsed.pairs,
      pairCount: parsed.pairs.length,
      currentIndex: 0,
      viewMode: "en",
      createdAt: now,
      updatedAt: now
    };

    const done = dbReady ? dbPutTranscript(record).then(() => refreshLibrary()) : Promise.resolve();
    done
      .then(() => {
        dom.pasteTextarea.value = "";
        if (dom.pasteTitleInput) dom.pasteTitleInput.value = "";
        closePasteDrawer();
        openTranscriptRecord(record);
      })
      .catch((err) => {
        showError(`Could not save transcript: ${err.message}`);
      });
  }

  // ==========================================================================
  // 6. FULLSCREEN TOGGLE (WITH VENDOR PREFIXES)
  // ==========================================================================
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

  // ==========================================================================
  // 7. ZERO-CLIPPING AUTO-FIT TYPOGRAPHY
  // ==========================================================================
  function fitTextToScreen() {
    if (!isOpen || dom.readerShell.classList.contains("br-hidden")) return;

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

  // ==========================================================================
  // 8. RENDER SENTENCE PAIR & LANGUAGE TOGGLE
  // ==========================================================================
  function renderReader() {
    if (!pairs || pairs.length === 0) return;

    const total = pairs.length;
    const item = pairs[currentIndex];

    dom.enText.textContent = item.en;
    dom.hiText.textContent = item.hi;
    dom.sentenceCounter.textContent = formatPairCounter(currentIndex, total);
    if (dom.docTitle) dom.docTitle.textContent = activeTranscriptTitle || "";

    dom.progressFill.style.transform = `scaleX(${(currentIndex + 1) / total})`;
    dom.slideRocker.setAttribute("aria-valuemax", String(total));
    dom.slideRocker.setAttribute("aria-valuenow", String(currentIndex + 1));

    if (viewMode === "en") {
      dom.cardEnglish.classList.remove("br-hidden");
      dom.cardHindi.classList.add("br-hidden");
      dom.dotEn.classList.add("on-en");
      dom.dotHi.classList.remove("on-hi");
      dom.modeCodeText.textContent = "EN";
    } else if (viewMode === "hi") {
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

    dom.langToggleBtn.setAttribute("data-mode", viewMode);
    requestAnimationFrame(fitTextToScreen);
  }

  function stepSentence(delta) {
    if (!pairs || pairs.length === 0) return;
    const nextIdx = currentIndex + delta;
    if (nextIdx >= 0 && nextIdx < pairs.length) {
      currentIndex = nextIdx;
      renderReader();
      scheduleSaveProgress();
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
      viewMode = "both";
      renderReader();
      scheduleSaveProgress();
      if (navigator.vibrate) {
        try {
          navigator.vibrate([10, 25, 10]);
        } catch (err) {}
      }
    } else {
      tapTimer = setTimeout(() => {
        tapTimer = null;
        viewMode = viewMode === "en" ? "hi" : "en";
        renderReader();
        scheduleSaveProgress();
        if (navigator.vibrate) {
          try {
            navigator.vibrate(10);
          } catch (err) {}
        }
      }, DOUBLE_TAP_WINDOW_MS);
    }
  }

  // ==========================================================================
  // 9. VERTICAL SLIDE-ROCKER
  // ==========================================================================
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

  // ==========================================================================
  // 10. EVENT BINDINGS & INIT
  // ==========================================================================
  function bindEvents() {
    if (dom.dockReaderBtn) {
      dom.dockReaderBtn.addEventListener("click", () => showOverlay("manual"));
    }

    dom.importBackBtn.addEventListener("click", () => hideOverlay(true));
    dom.readerBackBtn.addEventListener("click", () => hideOverlay(true));
    dom.changeFileBtn.addEventListener("click", openLibraryView);

    dom.importFsBtn.addEventListener("click", toggleFullscreen);
    dom.readerFsBtn.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreenIcons);
    document.addEventListener("webkitfullscreenchange", updateFullscreenIcons);

    dom.fileInput.addEventListener("change", onFilesSelected);

    const fileLabel = rootEl.querySelector('label[for="brFileInput"]');
    if (fileLabel) {
      fileLabel.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          dom.fileInput.click();
        }
      });
    }

    dom.sampleBtn.addEventListener("click", handleLoadSample);

    if (dom.copyPromptBtn) {
      dom.copyPromptBtn.addEventListener("click", handleCopyPrompt);
    }

    dom.togglePasteBtn.addEventListener("click", () => {
      if (dom.pasteDrawer.classList.contains("br-hidden")) {
        dom.pasteDrawer.classList.remove("br-hidden");
        dom.togglePasteBtn.classList.add("is-active");
        dom.togglePasteBtn.setAttribute("aria-expanded", "true");
        if (App.history) {
          App.history.push("reader-paste", closePasteDrawer);
        }
        if (dom.pasteTitleInput) dom.pasteTitleInput.focus();
        else dom.pasteTextarea.focus();
      } else {
        closePasteDrawer();
      }
    });

    if (dom.cancelPasteBtn) {
      dom.cancelPasteBtn.addEventListener("click", closePasteDrawer);
    }

    dom.loadPastedBtn.addEventListener("click", handleSavePasted);

    if (dom.librarySearch) {
      dom.librarySearch.addEventListener("input", renderLibrary);
    }

    dom.langToggleBtn.addEventListener("pointerdown", onLangButtonActivate);
    dom.langToggleBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        onLangButtonActivate(e);
      }
    });

    dom.slideRocker.addEventListener("pointerdown", onRockerPointerDown);
    dom.slideRocker.addEventListener("pointermove", onRockerPointerMove);
    dom.slideRocker.addEventListener("pointerup", onRockerPointerUp);
    dom.slideRocker.addEventListener("pointercancel", onRockerPointerUp);

    window.addEventListener("resize", () => {
      handleOrientationEvaluate();
      requestAnimationFrame(fitTextToScreen);
    });

    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        handleOrientationEvaluate();
        requestAnimationFrame(fitTextToScreen);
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
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (dom.pasteDrawer && !dom.pasteDrawer.classList.contains("br-hidden")) {
          closePasteDrawer();
        } else {
          hideOverlay(true);
        }
        return;
      }

      if (dom.readerShell.classList.contains("br-hidden")) return;

      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        stepSentence(1);
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        stepSentence(-1);
      } else if (e.key === "t" || e.key === "T") {
        viewMode = viewMode === "en" ? "hi" : "en";
        renderReader();
        scheduleSaveProgress();
      } else if (e.key === "b" || e.key === "B") {
        viewMode = "both";
        renderReader();
        scheduleSaveProgress();
      }
    });
  }

  function init() {
    bindEvents();
    openDatabase()
      .then(() => refreshLibrary())
      .catch((err) => {
        showError(`Offline storage unavailable (${err.message}). Imported transcripts will stay open for this session only.`);
      })
      .finally(() => {
        // Check if device opened directly in mobile landscape
        handleOrientationEvaluate();
      });
  }

  App.reader = {
    open: () => showOverlay("manual"),
    close: () => hideOverlay(true),
    isOpen: () => isOpen
  };

  init();
})(window.PrinciplesApp);
