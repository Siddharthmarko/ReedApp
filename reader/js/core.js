window.BilingualReader = window.BilingualReader || {};
window.PrinciplesApp = window.PrinciplesApp || {};

((Reader) => {
  "use strict";

  const rootEl = document.getElementById("bilingualReaderRoot");
  if (!rootEl) return;

  const DB_NAME = "bilingual_sketchbook_db";
  const DB_VERSION = 2;
  const STORE_TRANSCRIPTS = "transcripts";
  const STORE_HIGHLIGHTS = "highlights";
  const STORE_META = "meta";
  const META_LAST_ID = "lastTranscriptId";
  const SAMPLE_ID = "sample_a2ui";
  const EXPORT_SCOPE_ALL = "__all__";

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
    "Do not use bullet points or numbering.",
    "Output Format Rules",
    "Do not paste the transcript in your response.",
    "Instead, give me the complete result as a downloadable \".txt\" file with the right, descriptive filename/title matching the topic of the transcript."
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
    toggleExportBtn: document.getElementById("brToggleExportBtn"),
    cancelExportBtn: document.getElementById("brCancelExportBtn"),
    exportDrawer: document.getElementById("brExportDrawer"),
    exportScopeSelect: document.getElementById("brExportScopeSelect"),
    exportTranscriptBtn: document.getElementById("brExportTranscriptBtn"),
    exportHighlightsBtn: document.getElementById("brExportHighlightsBtn"),
    exportBothBtn: document.getElementById("brExportBothBtn"),
    tabTranscripts: document.getElementById("brTabTranscripts"),
    tabHighlights: document.getElementById("brTabHighlights"),
    errorBanner: document.getElementById("brErrorBanner"),
    statusBanner: document.getElementById("brStatusBanner"),
    librarySection: document.getElementById("brLibrarySection"),
    libraryCount: document.getElementById("brLibraryCount"),
    librarySearch: document.getElementById("brLibrarySearch"),
    libraryList: document.getElementById("brLibraryList"),
    highlightsSection: document.getElementById("brHighlightsSection"),
    highlightsActions: document.getElementById("brHighlightsActions"),
    highlightsFilterBar: document.getElementById("brHighlightsFilterBar"),
    highlightsFilterName: document.getElementById("brHighlightsFilterName"),
    clearHlFilterBtn: document.getElementById("brClearHlFilterBtn"),
    highlightsCount: document.getElementById("brHighlightsCount"),
    highlightsSearch: document.getElementById("brHighlightsSearch"),
    highlightsList: document.getElementById("brHighlightsList"),
    exportAllHlBtn: document.getElementById("brExportAllHlBtn"),
    openHighlightsBtn: document.getElementById("brOpenHighlightsBtn"),
    changeFileBtn: document.getElementById("brChangeFileBtn"),
    topHud: rootEl.querySelector(".br-top-hud"),
    readingPane: rootEl.querySelector(".br-reading-pane"),
    progressTrack: rootEl.querySelector(".br-progress-track"),
    stageArea: document.getElementById("brStageArea"),
    sentenceStack: document.getElementById("brSentenceStack"),
    cardEnglish: document.getElementById("brCardEnglish"),
    cardHindi: document.getElementById("brCardHindi"),
    enText: document.getElementById("brEnText"),
    hiText: document.getElementById("brHiText"),
    hlPopover: document.getElementById("brHlPopover"),
    hlPopoverText: document.getElementById("brHlPopoverText"),
    hlPopoverDeleteBtn: document.getElementById("brHlPopoverDeleteBtn"),
    hlToast: document.getElementById("brHlToast"),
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

  const state = {
    dbReady: false,
    libraryItems: [],
    highlightsList: [],
    highlightsFilterTranscriptId: null,
    highlightsFilterTitle: "",
    activeLibraryTab: "transcripts", // 'transcripts' | 'highlights'
    activeTranscriptId: null,
    activeTranscriptTitle: "",
    pairs: [],
    currentIndex: 0,
    viewMode: "en", // 'en' | 'hi' | 'both'
    pendingSelection: null,
    activePopoverHighlightId: null,
    isOpen: false,
    openSource: null, // 'auto' | 'manual'
    userDismissedInLandscape: false
  };

  const mobileLandscapeMQ = window.matchMedia
    ? window.matchMedia("(orientation: landscape) and (max-height: 560px) and (max-width: 960px)")
    : null;

  let hlToastTimer = null;

  function isMobileLandscape() {
    if (mobileLandscapeMQ) {
      return mobileLandscapeMQ.matches;
    }
    return window.innerWidth > window.innerHeight && window.innerHeight <= 560 && window.innerWidth <= 960;
  }

  function generateId() {
    return `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function generateHighlightId() {
    return `hl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function sanitizeFilename(name) {
    const cleaned = String(name || "export")
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80);
    return cleaned || "export";
  }

  function stripExtension(filename) {
    return String(filename || "Untitled").replace(/\.[^.]+$/, "").trim() || "Untitled";
  }

  function formatPairCounter(index, total) {
    const padLen = Math.max(2, String(total).length);
    const curLabel = String(Math.min(index + 1, total)).padStart(padLen, "0");
    const totLabel = String(total).padStart(padLen, "0");
    return `${curLabel} / ${totLabel}`;
  }

  function showReaderToast(msg) {
    if (!dom.hlToast) return;
    dom.hlToast.textContent = msg;
    dom.hlToast.classList.remove("br-hidden");
    clearTimeout(hlToastTimer);
    hlToastTimer = setTimeout(() => {
      if (dom.hlToast) dom.hlToast.classList.add("br-hidden");
    }, 1800);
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

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
    }
    return fallbackCopyText(text);
  }

  Reader.rootEl = rootEl;
  Reader.dom = dom;
  Reader.state = state;
  Reader.mobileLandscapeMQ = mobileLandscapeMQ;
  Reader.constants = {
    DB_NAME,
    DB_VERSION,
    STORE_TRANSCRIPTS,
    STORE_HIGHLIGHTS,
    STORE_META,
    META_LAST_ID,
    SAMPLE_ID,
    EXPORT_SCOPE_ALL,
    TRANSCRIPT_PROMPT,
    SAMPLE_TRANSCRIPT
  };
  Reader.utils = {
    isMobileLandscape,
    generateId,
    generateHighlightId,
    sanitizeFilename,
    stripExtension,
    formatPairCounter,
    showReaderToast,
    showError,
    showStatus,
    clearBanners,
    copyTextToClipboard
  };
})(window.BilingualReader);
