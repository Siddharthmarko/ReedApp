((App) => {
  "use strict";

  const { state, dom, data, ui, persistPrinciples } = App;

  function exportPrinciplesToJsonFile() {
    try {
      const formatted = JSON.stringify(state.principles, null, 2);
      const now = new Date();
      const dateStamp = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
      ].join("-");
      const filename = `my-principles-${dateStamp}.json`;

      const blob = new Blob([formatted], { type: "application/json;charset=utf-8" });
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

      ui.showToast(`Exported ${filename}`);
    } catch (err) {
      console.error("JSON export failed:", err);
      ui.showToast("Could not export JSON file");
    }
  }

  function openResetModal() {
    const wasVisible = dom.resetModalBackdrop.classList.contains("is-visible");
    state.resetStep = 1;
    dom.resetStepPill.textContent = "Confirmation 1 of 2";
    dom.resetModalTitle.textContent = "Reset to Defaults?";
    dom.resetModalDesc.textContent =
      "This will replace your current local principles with the original default template. You can back up your JSON first.";
    dom.resetProceedBtn.textContent = "Continue";
    dom.resetModalBackdrop.classList.add("is-visible");
    dom.resetModalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (!wasVisible && App.history) {
      App.history.push("reset-modal", closeResetModal);
    }
  }

  function closeResetModal() {
    if (!dom.resetModalBackdrop.classList.contains("is-visible")) return;
    dom.resetModalBackdrop.classList.remove("is-visible");
    dom.resetModalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    state.resetStep = 0;
    if (App.history) {
      App.history.pop("reset-modal");
    }
  }

  function initResetModal() {
    dom.resetProceedBtn.addEventListener("click", () => {
      if (state.resetStep === 1) {
        state.resetStep = 2;
        dom.resetStepPill.textContent = "Final Confirmation 2 of 2";
        dom.resetModalTitle.textContent = "Are you completely sure?";
        dom.resetModalDesc.textContent =
          "All custom topics, subtopics, and edits stored on this device will be permanently overwritten.";
        dom.resetProceedBtn.textContent = "Yes, Restore Defaults";
        return;
      }

      if (state.resetStep === 2) {
        state.principles = data.cloneDefaults();
        state.expandedTopicIds = new Set(state.principles.length > 0 ? [state.principles[0].id] : []);
        persistPrinciples();
        closeResetModal();
        App.accordion.render();
        ui.showToast("Restored default principles");
      }
    });

    dom.resetCancelBtn.addEventListener("click", closeResetModal);
    dom.resetModalBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.resetModalBackdrop) closeResetModal();
    });
  }

  App.modals = {
    exportPrinciplesToJsonFile,
    openResetModal,
    closeResetModal,
    initResetModal
  };
})(window.PrinciplesApp);
