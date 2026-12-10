((App) => {
  "use strict";

  const { state, dom } = App;

  let activeDrag = null;
  let rafScrollId = null;

  function updatePlaceholderPosition(clientY) {
    if (!activeDrag || !activeDrag.started) return;
    const { placeholder } = activeDrag;
    const container = dom.topicsContainer;

    const siblings = Array.from(container.children).filter(
      (el) => el.matches(".topic-item") && !el.classList.contains("is-drag-source")
    );

    let insertBeforeEl = null;
    for (const sib of siblings) {
      const rect = sib.getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      if (clientY < midpoint) {
        insertBeforeEl = sib;
        break;
      }
    }

    if (insertBeforeEl) {
      if (placeholder.nextElementSibling !== insertBeforeEl) {
        container.insertBefore(placeholder, insertBeforeEl);
      }
    } else if (container.lastElementChild !== placeholder) {
      container.appendChild(placeholder);
    }
  }

  function autoScrollTick() {
    if (!activeDrag || !activeDrag.started) {
      rafScrollId = null;
      return;
    }

    const y = activeDrag.lastClientY;
    const vh = window.innerHeight;
    const topZone = 76;
    const bottomZone = vh - 104;
    let delta = 0;

    if (y < topZone) {
      delta = -Math.ceil(((topZone - y) / topZone) * 14);
    } else if (y > bottomZone) {
      delta = Math.ceil(((y - bottomZone) / (vh - bottomZone)) * 14);
    }

    if (delta !== 0) {
      window.scrollBy(0, delta);
      updatePlaceholderPosition(activeDrag.lastClientY);
    }

    rafScrollId = requestAnimationFrame(autoScrollTick);
  }

  function startDragVisuals() {
    const { sourceEl, startX, startY } = activeDrag;
    const rect = sourceEl.getBoundingClientRect();

    activeDrag.started = true;
    activeDrag.rect = rect;

    const ghost = sourceEl.cloneNode(true);
    ghost.classList.add("drag-ghost");
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);
    activeDrag.ghost = ghost;

    const placeholder = document.createElement("div");
    placeholder.className = "drag-placeholder is-topic";
    placeholder.style.height = `${rect.height}px`;
    activeDrag.placeholder = placeholder;

    dom.topicsContainer.insertBefore(placeholder, sourceEl);
    sourceEl.classList.add("is-drag-source");

    document.body.classList.add("is-dragging");
    activeDrag.prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";

    activeDrag.lastClientX = startX;
    activeDrag.lastClientY = startY;
    rafScrollId = requestAnimationFrame(autoScrollTick);
  }

  function commitDragResult() {
    const { sourceEl, placeholder } = activeDrag;
    const topicId = sourceEl.dataset.topicId;
    const fromIdx = state.principles.findIndex((t) => t.id === topicId);

    let toIdx = 0;
    for (const child of dom.topicsContainer.children) {
      if (child === placeholder) break;
      if (child.matches(".topic-item") && !child.classList.contains("is-drag-source")) {
        toIdx += 1;
      }
    }

    if (fromIdx === -1 || fromIdx === toIdx) return false;
    const [moved] = state.principles.splice(fromIdx, 1);
    state.principles.splice(toIdx, 0, moved);
    return true;
  }

  function cleanupDrag(commit) {
    if (!activeDrag) return;

    if (rafScrollId !== null) {
      cancelAnimationFrame(rafScrollId);
      rafScrollId = null;
    }

    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerCancel);
    window.removeEventListener("keydown", onDragKeyDown);
    window.removeEventListener("blur", onPointerCancel);

    let changed = false;
    if (activeDrag.started) {
      if (commit) {
        changed = commitDragResult();
      }
      if (activeDrag.ghost && activeDrag.ghost.parentElement) {
        activeDrag.ghost.parentElement.removeChild(activeDrag.ghost);
      }
      if (activeDrag.placeholder && activeDrag.placeholder.parentElement) {
        activeDrag.placeholder.parentElement.removeChild(activeDrag.placeholder);
      }
      activeDrag.sourceEl.classList.remove("is-drag-source");
      document.body.classList.remove("is-dragging");
      document.documentElement.style.scrollBehavior = activeDrag.prevScrollBehavior || "";
    }

    activeDrag = null;

    if (changed) {
      App.persistPrinciples();
      App.accordion.render();
    }
  }

  function onPointerMove(e) {
    if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;

    const dx = e.clientX - activeDrag.startX;
    const dy = e.clientY - activeDrag.startY;

    if (!activeDrag.started) {
      if (Math.hypot(dx, dy) < 4) return;
      startDragVisuals();
    }

    e.preventDefault();
    activeDrag.lastClientX = e.clientX;
    activeDrag.lastClientY = e.clientY;

    activeDrag.ghost.style.top = `${activeDrag.rect.top + dy}px`;
    activeDrag.ghost.style.left = `${activeDrag.rect.left + dx * 0.14}px`;

    updatePlaceholderPosition(e.clientY);
  }

  function onPointerUp(e) {
    if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
    cleanupDrag(true);
  }

  function onPointerCancel() {
    cleanupDrag(false);
  }

  function onDragKeyDown(e) {
    if (e.key === "Escape") {
      cleanupDrag(false);
    }
  }

  function onHandlePointerDown(e) {
    if (state.searchQuery.trim() !== "") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const handle = e.target.closest(".topic-drag-handle");
    if (!handle) return;

    const sourceEl = handle.closest(".topic-item");
    if (!sourceEl || !sourceEl.parentElement) return;

    e.preventDefault();

    activeDrag = {
      sourceEl,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      started: false,
      rect: null,
      ghost: null,
      placeholder: null,
      prevScrollBehavior: ""
    };

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("keydown", onDragKeyDown);
    window.addEventListener("blur", onPointerCancel);
  }

  function initDragAndDrop() {
    dom.topicsContainer.addEventListener("pointerdown", onHandlePointerDown);
  }

  App.drag = {
    initDragAndDrop
  };
})(window.PrinciplesApp);
