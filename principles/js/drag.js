((App) => {
  "use strict";

  const { state, dom } = App;

  const LEVEL_CONFIG = {
    topic: {
      handleSelector: ".topic-drag-handle",
      itemSelector: ".topic-item",
      placeholderClass: "is-topic",
      ghostClass: ""
    },
    subtopic: {
      handleSelector: ".subtopic-drag-handle",
      itemSelector: ".subtopic-block",
      placeholderClass: "is-subtopic",
      ghostClass: "is-subtopic-ghost"
    },
    item: {
      handleSelector: ".item-drag-handle",
      itemSelector: ".leaf-item-row",
      placeholderClass: "is-item",
      ghostClass: "is-item-ghost"
    }
  };

  let activeDrag = null;
  let rafScrollId = null;

  function updatePlaceholderPosition(clientY) {
    if (!activeDrag || !activeDrag.started) return;
    const { container, placeholder, config } = activeDrag;

    const siblings = Array.from(container.children).filter(
      (el) => el.matches(config.itemSelector) && !el.classList.contains("is-drag-source")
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
    const stickyBottom = dom.stickyToolbar ? dom.stickyToolbar.getBoundingClientRect().bottom : 0;
    const topZone = Math.max(76, stickyBottom + 28);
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
    const { container, sourceEl, config, startX, startY } = activeDrag;
    const rect = sourceEl.getBoundingClientRect();

    activeDrag.started = true;
    activeDrag.rect = rect;

    const ghost = sourceEl.cloneNode(true);
    ghost.classList.add("drag-ghost");
    if (config.ghostClass) ghost.classList.add(config.ghostClass);
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);
    activeDrag.ghost = ghost;

    const placeholder = document.createElement(sourceEl.tagName === "LI" ? "li" : "div");
    placeholder.className = `drag-placeholder ${config.placeholderClass}`;
    placeholder.style.height = `${rect.height}px`;
    activeDrag.placeholder = placeholder;

    container.insertBefore(placeholder, sourceEl);
    sourceEl.classList.add("is-drag-source");

    document.body.classList.add("is-dragging");
    if (App.ui && App.ui.haptic) App.ui.haptic(10);
    activeDrag.prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";

    activeDrag.lastClientX = startX;
    activeDrag.lastClientY = startY;
    rafScrollId = requestAnimationFrame(autoScrollTick);
  }

  function getTargetArray(dragType, sourceEl, container) {
    if (dragType === "topic") {
      return {
        list: state.principles,
        itemId: sourceEl.dataset.topicId,
        idKey: "id"
      };
    }

    if (dragType === "subtopic") {
      const topic = state.principles.find((t) => t.id === (sourceEl.dataset.topicId || container.dataset.topicId));
      return topic
        ? {
            list: topic.subtopics,
            itemId: sourceEl.dataset.subtopicId,
            idKey: "id"
          }
        : null;
    }

    if (dragType === "item") {
      const topic = state.principles.find((t) => t.id === (sourceEl.dataset.topicId || container.dataset.topicId));
      const sub = topic?.subtopics.find((s) => s.id === (sourceEl.dataset.subtopicId || container.dataset.subtopicId));
      return sub
        ? {
            list: sub.items,
            itemId: sourceEl.dataset.itemId,
            idKey: "id"
          }
        : null;
    }

    return null;
  }

  function commitDragResult() {
    const { dragType, container, sourceEl, placeholder, config } = activeDrag;
    const target = getTargetArray(dragType, sourceEl, container);
    if (!target || !target.list) return false;

    const fromIdx = target.list.findIndex((entry) => entry[target.idKey] === target.itemId);

    let toIdx = 0;
    for (const child of container.children) {
      if (child === placeholder) break;
      if (child.matches(config.itemSelector) && !child.classList.contains("is-drag-source")) {
        toIdx += 1;
      }
    }

    if (fromIdx === -1 || fromIdx === toIdx) return false;
    const [moved] = target.list.splice(fromIdx, 1);
    target.list.splice(toIdx, 0, moved);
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
      if (App.ui && App.ui.haptic) App.ui.haptic(6);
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

    activeDrag.ghost.style.transform = `translate3d(${dx * 0.14}px, ${dy}px, 0) scale(1.015)`;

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
    if (!state.reorderMode) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const handle = e.target.closest(".drag-handle");
    if (!handle) return;

    const dragType = handle.dataset.dragType;
    if (!dragType || dragType !== state.reorderMode) return;

    const config = LEVEL_CONFIG[dragType];
    if (!config) return;

    const sourceEl = handle.closest(config.itemSelector);
    if (!sourceEl || !sourceEl.parentElement) return;

    e.preventDefault();
    e.stopPropagation();

    activeDrag = {
      dragType,
      config,
      container: sourceEl.parentElement,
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
