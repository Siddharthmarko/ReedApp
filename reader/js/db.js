((Reader) => {
  "use strict";

  if (!Reader || !Reader.rootEl) return;

  const { state, constants } = Reader;
  let dbPromise = null;
  let saveProgressTimer = null;

  function openDatabase() {
    if (dbPromise) return dbPromise;

    if (!window.indexedDB) {
      return Promise.reject(new Error("IndexedDB is not supported in this browser."));
    }

    dbPromise = new Promise((resolve, reject) => {
      const req = window.indexedDB.open(constants.DB_NAME, constants.DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(constants.STORE_TRANSCRIPTS)) {
          const store = db.createObjectStore(constants.STORE_TRANSCRIPTS, { keyPath: "id" });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains(constants.STORE_META)) {
          db.createObjectStore(constants.STORE_META, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(constants.STORE_HIGHLIGHTS)) {
          const hlStore = db.createObjectStore(constants.STORE_HIGHLIGHTS, { keyPath: "id" });
          hlStore.createIndex("transcriptId", "transcriptId", { unique: false });
          hlStore.createIndex("createdAt", "createdAt", { unique: false });
        }
      };

      req.onsuccess = (event) => {
        state.dbReady = true;
        resolve(event.target.result);
      };

      req.onerror = () => {
        reject(req.error || new Error("Unable to open IndexedDB."));
      };
    });

    return dbPromise;
  }

  function getAllTranscripts() {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_TRANSCRIPTS, "readonly");
          const store = tx.objectStore(constants.STORE_TRANSCRIPTS);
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

  function putTranscript(record) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_TRANSCRIPTS, "readwrite");
          const store = tx.objectStore(constants.STORE_TRANSCRIPTS);
          const req = store.put(record);
          req.onsuccess = () => resolve(record);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function getTranscript(id) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_TRANSCRIPTS, "readonly");
          const store = tx.objectStore(constants.STORE_TRANSCRIPTS);
          const req = store.get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function deleteTranscript(id) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_TRANSCRIPTS, "readwrite");
          const store = tx.objectStore(constants.STORE_TRANSCRIPTS);
          const req = store.delete(id);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        })
    );
  }

  function getMeta(key) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_META, "readonly");
          const store = tx.objectStore(constants.STORE_META);
          const req = store.get(key);
          req.onsuccess = () => resolve(req.result ? req.result.value : null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function setMeta(key, value) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_META, "readwrite");
          const store = tx.objectStore(constants.STORE_META);
          const req = store.put({ key, value });
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        })
    );
  }

  function getAllHighlights() {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_HIGHLIGHTS, "readonly");
          const store = tx.objectStore(constants.STORE_HIGHLIGHTS);
          const req = store.getAll();
          req.onsuccess = () => {
            const list = Array.isArray(req.result) ? req.result : [];
            list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            resolve(list);
          };
          req.onerror = () => reject(req.error);
        })
    );
  }

  function putHighlight(record) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_HIGHLIGHTS, "readwrite");
          const store = tx.objectStore(constants.STORE_HIGHLIGHTS);
          const req = store.put(record);
          req.onsuccess = () => resolve(record);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function deleteHighlight(id) {
    return openDatabase().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(constants.STORE_HIGHLIGHTS, "readwrite");
          const store = tx.objectStore(constants.STORE_HIGHLIGHTS);
          const req = store.delete(id);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        })
    );
  }

  function cancelScheduledSave() {
    clearTimeout(saveProgressTimer);
  }

  function scheduleSaveProgress() {
    if (!state.dbReady || !state.activeTranscriptId) return;
    clearTimeout(saveProgressTimer);
    saveProgressTimer = setTimeout(() => {
      const targetId = state.activeTranscriptId;
      const targetIdx = state.currentIndex;
      const targetMode = state.viewMode;
      getTranscript(targetId)
        .then((existing) => {
          if (!existing) return null;
          existing.currentIndex = targetIdx;
          existing.viewMode = targetMode;
          existing.updatedAt = Date.now();
          return putTranscript(existing).then(() => {
            const cached = state.libraryItems.find((item) => item.id === targetId);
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

  Reader.db = {
    openDatabase,
    getAllTranscripts,
    putTranscript,
    getTranscript,
    deleteTranscript,
    getMeta,
    setMeta,
    getAllHighlights,
    putHighlight,
    deleteHighlight,
    cancelScheduledSave,
    scheduleSaveProgress
  };
})(window.BilingualReader);
