window.PrinciplesApp = window.PrinciplesApp || {};

((App) => {
  "use strict";

  const STORAGE_KEY = "my_principles";

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(App.defaults.DEFAULT_PRINCIPLES));
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function loadPrinciples() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null || raw.trim() === "") {
        const initial = cloneDefaults();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || App.defaults.isLegacyPlaceholder(parsed)) {
        const initial = cloneDefaults();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      return parsed;
    } catch (err) {
      console.error("Failed to read localStorage:", err);
      return cloneDefaults();
    }
  }

  function savePrinciples(principles) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(principles));
  }

  App.data = {
    STORAGE_KEY,
    cloneDefaults,
    generateId,
    loadPrinciples,
    savePrinciples
  };
})(window.PrinciplesApp);
