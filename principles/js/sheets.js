((App) => {
  "use strict";

  const { state, dom, data, ui, icons, persistPrinciples } = App;

  const EDIT_ICON = [{ d: "M12 20h9" }, { d: "M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" }];
  const ADD_ICON = [{ d: "M12 5v14" }, { d: "M5 12h14" }];
  const TRASH_ICON = [
    { d: "M3 6h18" },
    { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" },
    { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" }
  ];

  function showSheet(badge, title, renderBodyFn) {
    const wasVisible = dom.sheetBackdrop.classList.contains("is-visible");
    resetSheetDragStyles();
    dom.sheetBadge.textContent = badge;
    dom.sheetTitle.textContent = title;
    dom.sheetBody.innerHTML = "";
    renderBodyFn(dom.sheetBody);
    dom.sheetBackdrop.classList.add("is-visible");
    dom.sheetBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (!wasVisible && App.history) {
      App.history.push("bottom-sheet", closeSheet);
    }
  }

  function closeSheet() {
    if (!dom.sheetBackdrop.classList.contains("is-visible")) return;
    resetSheetDragStyles();
    dom.sheetBackdrop.classList.remove("is-visible");
    dom.sheetBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    state.activeSheetContext = null;
    if (App.history) {
      App.history.pop("bottom-sheet");
    }
  }

  const bottomSheetEl = document.getElementById("bottomSheet");
  let sheetDrag = null;

  function resetSheetDragStyles() {
    if (bottomSheetEl) {
      bottomSheetEl.classList.remove("is-sheet-dragging");
      bottomSheetEl.style.transform = "";
    }
    if (dom.sheetBackdrop) {
      dom.sheetBackdrop.classList.remove("is-sheet-dragging");
      dom.sheetBackdrop.style.opacity = "";
    }
  }

  function initSheetSwipeToDismiss() {
    if (!bottomSheetEl || !dom.sheetBackdrop) return;
    let suppressNextClick = false;

    bottomSheetEl.addEventListener(
      "click",
      (e) => {
        if (!suppressNextClick) return;
        suppressNextClick = false;
        e.preventDefault();
        e.stopPropagation();
      },
      true
    );

    function onSheetPointerDown(e) {
      if (!dom.sheetBackdrop.classList.contains("is-visible")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const target = e.target;
      if (!target || typeof target.closest !== "function") return;
      if (target.closest("input, textarea, select, .sheet-close-btn")) return;

      const fromHeaderOrHandle = Boolean(target.closest(".sheet-handle, .sheet-header"));
      if (!fromHeaderOrHandle && bottomSheetEl.scrollTop > 0) return;

      sheetDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastY: e.clientY,
        lastTime: performance.now(),
        startTime: performance.now(),
        fromHeaderOrHandle,
        dragging: false
      };

      window.addEventListener("pointermove", onSheetPointerMove, { passive: false });
      window.addEventListener("pointerup", onSheetPointerEnd);
      window.addEventListener("pointercancel", onSheetPointerEnd);
    }

    function onSheetPointerMove(e) {
      if (!sheetDrag || e.pointerId !== sheetDrag.pointerId) return;

      const dx = e.clientX - sheetDrag.startX;
      const dy = e.clientY - sheetDrag.startY;

      if (!sheetDrag.dragging) {
        if (dy < 6) {
          if (dy < -10) {
            cleanupSheetDrag();
          }
          return;
        }
        if (Math.abs(dx) > Math.abs(dy) * 1.2) {
          cleanupSheetDrag();
          return;
        }
        if (!sheetDrag.fromHeaderOrHandle && bottomSheetEl.scrollTop > 0) {
          cleanupSheetDrag();
          return;
        }
        sheetDrag.dragging = true;
        bottomSheetEl.classList.add("is-sheet-dragging");
        dom.sheetBackdrop.classList.add("is-sheet-dragging");
      }

      e.preventDefault();
      const clampedDy = Math.max(0, dy);
      const sheetHeight = Math.max(180, bottomSheetEl.offsetHeight || 320);
      const opacity = Math.max(0.25, 1 - (clampedDy / sheetHeight) * 0.85);

      bottomSheetEl.style.transform = `translate3d(0, ${clampedDy}px, 0)`;
      dom.sheetBackdrop.style.opacity = String(opacity);

      sheetDrag.lastY = e.clientY;
      sheetDrag.lastTime = performance.now();
    }

    function cleanupSheetDrag() {
      window.removeEventListener("pointermove", onSheetPointerMove);
      window.removeEventListener("pointerup", onSheetPointerEnd);
      window.removeEventListener("pointercancel", onSheetPointerEnd);
      sheetDrag = null;
    }

    function onSheetPointerEnd(e) {
      if (!sheetDrag || e.pointerId !== sheetDrag.pointerId) return;

      const drag = sheetDrag;
      cleanupSheetDrag();

      if (!drag.dragging) return;

      suppressNextClick = true;
      setTimeout(() => {
        suppressNextClick = false;
      }, 120);

      const dy = Math.max(0, e.clientY - drag.startY);
      const dt = Math.max(1, performance.now() - drag.startTime);
      const velocity = dy / dt;
      const shouldDismiss = dy > 96 || (dy > 42 && velocity > 0.45);

      if (shouldDismiss) {
        ui.haptic(6);
        closeSheet();
      } else {
        resetSheetDragStyles();
      }
    }

    bottomSheetEl.addEventListener("pointerdown", onSheetPointerDown, { passive: true });
  }

  initSheetSwipeToDismiss();

  function buildActionButton(label, iconPaths, isDanger, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `sheet-action-btn${isDanger ? " is-danger" : ""}`;

    const iconWrap = document.createElement("span");
    iconWrap.className = "sheet-action-icon";
    iconWrap.appendChild(ui.createSvgIcon(iconPaths, 17, 2));

    const textSpan = document.createElement("span");
    textSpan.textContent = label;

    btn.append(iconWrap, textSpan);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function buildAppearancePicker(initialIcon, initialTone) {
    let selectedIcon = initialIcon;
    let selectedTone = initialTone;

    const wrapper = document.createElement("div");
    wrapper.className = "picker-section";

    const iconLabel = document.createElement("span");
    iconLabel.className = "form-label";
    iconLabel.textContent = "Icon";

    const iconGrid = document.createElement("div");
    iconGrid.className = "icon-grid";

    const toneLabel = document.createElement("span");
    toneLabel.className = "form-label";
    toneLabel.textContent = "Color";

    const toneRow = document.createElement("div");
    toneRow.className = "tone-row";

    function syncSelectionUI() {
      const toneDef = icons.TONES[selectedTone] || icons.TONES.peach;
      iconGrid.querySelectorAll(".icon-choice-btn").forEach((btn) => {
        const active = btn.dataset.iconKey === selectedIcon;
        btn.classList.toggle("is-selected", active);
        btn.style.backgroundColor = active ? toneDef.bg : "";
        btn.style.color = active ? toneDef.fg : "";
      });
      toneRow.querySelectorAll(".tone-swatch-btn").forEach((btn) => {
        btn.classList.toggle("is-selected", btn.dataset.toneKey === selectedTone);
      });
    }

    Object.entries(icons.ICONS).forEach(([key, def]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-choice-btn";
      btn.dataset.iconKey = key;
      btn.title = def.label;
      btn.setAttribute("aria-label", `${def.label} icon`);
      btn.appendChild(ui.createSvgIcon(def.paths, 18, 1.9));
      btn.addEventListener("click", () => {
        selectedIcon = key;
        syncSelectionUI();
      });
      iconGrid.appendChild(btn);
    });

    Object.entries(icons.TONES).forEach(([key, def]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tone-swatch-btn";
      btn.dataset.toneKey = key;
      btn.style.backgroundColor = def.bg;
      btn.title = def.label;
      btn.setAttribute("aria-label", `${def.label} color`);

      const dot = document.createElement("span");
      dot.className = "tone-swatch-dot";
      dot.style.backgroundColor = def.fg;
      btn.appendChild(dot);

      btn.addEventListener("click", () => {
        selectedTone = key;
        syncSelectionUI();
      });
      toneRow.appendChild(btn);
    });

    syncSelectionUI();
    wrapper.append(iconLabel, iconGrid, toneLabel, toneRow);

    return {
      element: wrapper,
      getValue: () => ({ icon: selectedIcon, tone: selectedTone })
    };
  }

  function buildTextForm({ label, placeholder, initialValue = "", multiline = false, saveLabel = "Save", extraEl = null, onSave, onCancel }) {
    const form = document.createElement("form");
    form.className = "sheet-form";

    const labelEl = document.createElement("label");
    labelEl.className = "form-label";
    const fieldId = "sheetFormField";
    labelEl.setAttribute("for", fieldId);
    labelEl.textContent = label;

    const field = document.createElement(multiline ? "textarea" : "input");
    field.id = fieldId;
    field.className = multiline ? "form-textarea" : "form-input";
    if (!multiline) field.type = "text";
    field.placeholder = placeholder;
    field.value = initialValue;

    const errorEl = document.createElement("p");
    errorEl.className = "form-error";
    errorEl.hidden = true;

    const btnRow = document.createElement("div");
    btnRow.className = "form-buttons";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn-secondary";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", onCancel);

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "btn-save";
    saveBtn.textContent = saveLabel;

    btnRow.append(cancelBtn, saveBtn);
    if (extraEl) {
      form.append(labelEl, field, errorEl, extraEl, btnRow);
    } else {
      form.append(labelEl, field, errorEl, btnRow);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = field.value.trim();
      if (!val) {
        errorEl.textContent = "Please enter some text before saving.";
        errorEl.hidden = false;
        field.focus();
        return;
      }
      onSave(val);
    });

    requestAnimationFrame(() => {
      field.focus();
      if (!multiline) {
        field.setSelectionRange(field.value.length, field.value.length);
      }
    });

    return form;
  }

  function buildDeleteConfirm({ message, confirmLabel, onConfirm, onCancel }) {
    const wrapper = document.createElement("div");
    wrapper.className = "sheet-form";

    const box = document.createElement("div");
    box.className = "confirm-box";
    box.textContent = message;

    const btnRow = document.createElement("div");
    btnRow.className = "form-buttons";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn-secondary";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", onCancel);

    const confirmBtn = document.createElement("button");
    confirmBtn.type = "button";
    confirmBtn.className = "btn-danger-solid";
    confirmBtn.textContent = confirmLabel;
    confirmBtn.addEventListener("click", onConfirm);

    btnRow.append(cancelBtn, confirmBtn);
    wrapper.append(box, btnRow);
    return wrapper;
  }

  function openTopicSheet(topicId) {
    const topicIndex = state.principles.findIndex((t) => t.id === topicId);
    const topic = state.principles[topicIndex];
    if (!topic) return;
    state.activeSheetContext = { type: "topic", topicId };
    const cleanTitle = icons.formatTopicDisplayTitle(topic.title) || topic.title;

    showSheet("Layer 1 • Topic", cleanTitle, (container) => {
      const menu = document.createElement("div");
      menu.className = "sheet-menu";

      menu.appendChild(
        buildActionButton("Edit Topic", EDIT_ICON, false, () => {
          const appearance = icons.resolveTopicAppearance(topic, topicIndex);
          const picker = buildAppearancePicker(appearance.iconKey, appearance.toneKey);
          showSheet("Edit Topic", cleanTitle, (c) => {
            c.appendChild(
              buildTextForm({
                label: "Topic Title",
                placeholder: "e.g., Career & Craft",
                initialValue: cleanTitle,
                extraEl: picker.element,
                onCancel: () => openTopicSheet(topicId),
                onSave: (newTitle) => {
                  const chosen = picker.getValue();
                  topic.title = newTitle;
                  topic.icon = chosen.icon;
                  topic.tone = chosen.tone;
                  persistPrinciples();
                  closeSheet();
                  App.accordion.render();
                  ui.showToast("Topic updated");
                }
              })
            );
          });
        })
      );

      menu.appendChild(
        buildActionButton("Add Subtopic", ADD_ICON, false, () =>
          openAddSubtopicSheet(topicId, true)
        )
      );

      menu.appendChild(
        buildActionButton("Delete Topic", TRASH_ICON, true, () => {
          showSheet("Confirm Deletion", topic.title, (c) => {
            c.appendChild(
              buildDeleteConfirm({
                message: `Delete "${topic.title}" along with ${ui.pluralize(topic.subtopics.length, "subtopic", "subtopics")}? This cannot be undone.`,
                confirmLabel: "Delete Topic",
                onCancel: () => openTopicSheet(topicId),
                onConfirm: () => {
                  state.principles = state.principles.filter((t) => t.id !== topicId);
                  state.expandedTopicIds.delete(topicId);
                  persistPrinciples();
                  closeSheet();
                  App.accordion.render();
                  ui.showToast("Topic deleted");
                }
              })
            );
          });
        })
      );

      container.appendChild(menu);
    });
  }

  function openAddSubtopicSheet(topicId, backToTopic = false) {
    const topic = state.principles.find((t) => t.id === topicId);
    if (!topic) return;

    showSheet("New Subtopic", `Under: ${topic.title}`, (container) => {
      container.appendChild(
        buildTextForm({
          label: "Subtopic Title",
          placeholder: "e.g., 1.4 Deep Focus",
          saveLabel: "Save",
          onCancel: () => (backToTopic ? openTopicSheet(topicId) : closeSheet()),
          onSave: (title) => {
            topic.subtopics.push({
              id: data.generateId("s"),
              title,
              items: []
            });
            state.expandedTopicIds.add(topic.id);
            persistPrinciples();
            closeSheet();
            App.accordion.render();
            ui.showToast("Subtopic added");
          }
        })
      );
    });
  }

  function openSubtopicSheet(topicId, subtopicId) {
    const topic = state.principles.find((t) => t.id === topicId);
    const sub = topic?.subtopics.find((s) => s.id === subtopicId);
    if (!topic || !sub) return;
    state.activeSheetContext = { type: "subtopic", topicId, subtopicId };

    showSheet("Layer 2 • Subtopic", sub.title, (container) => {
      const menu = document.createElement("div");
      menu.className = "sheet-menu";

      menu.appendChild(
        buildActionButton("Edit Subtopic Title", EDIT_ICON, false, () => {
          showSheet("Edit Subtopic", sub.title, (c) => {
            c.appendChild(
              buildTextForm({
                label: "Subtopic Title",
                placeholder: "e.g., 1.1 Health & Vitality",
                initialValue: sub.title,
                onCancel: () => openSubtopicSheet(topicId, subtopicId),
                onSave: (newTitle) => {
                  sub.title = newTitle;
                  persistPrinciples();
                  closeSheet();
                  App.accordion.render();
                  ui.showToast("Subtopic updated");
                }
              })
            );
          });
        })
      );

      menu.appendChild(
        buildActionButton("Add Next Subtopic (Leaf Item)", ADD_ICON, false, () =>
          openAddItemSheet(topicId, subtopicId, true)
        )
      );

      menu.appendChild(
        buildActionButton("Delete Subtopic", TRASH_ICON, true, () => {
          showSheet("Confirm Deletion", sub.title, (c) => {
            c.appendChild(
              buildDeleteConfirm({
                message: `Delete "${sub.title}" and its ${ui.pluralize(sub.items.length, "item", "items")}?`,
                confirmLabel: "Delete Subtopic",
                onCancel: () => openSubtopicSheet(topicId, subtopicId),
                onConfirm: () => {
                  topic.subtopics = topic.subtopics.filter((s) => s.id !== subtopicId);
                  persistPrinciples();
                  closeSheet();
                  App.accordion.render();
                  ui.showToast("Subtopic deleted");
                }
              })
            );
          });
        })
      );

      container.appendChild(menu);
    });
  }

  function openAddItemSheet(topicId, subtopicId, backToSubtopic = false) {
    const topic = state.principles.find((t) => t.id === topicId);
    const sub = topic?.subtopics.find((s) => s.id === subtopicId);
    if (!topic || !sub) return;

    showSheet("New Leaf Item", `Under: ${sub.title}`, (container) => {
      container.appendChild(
        buildTextForm({
          label: "Principle / Item Text",
          placeholder: "Write a clear, actionable principle...",
          multiline: true,
          saveLabel: "Save",
          onCancel: () => (backToSubtopic ? openSubtopicSheet(topicId, subtopicId) : closeSheet()),
          onSave: (text) => {
            sub.items.push({
              id: data.generateId("i"),
              text
            });
            state.expandedTopicIds.add(topic.id);
            persistPrinciples();
            closeSheet();
            App.accordion.render();
            ui.showToast("Principle added");
          }
        })
      );
    });
  }

  function openItemSheet(topicId, subtopicId, itemId) {
    const topic = state.principles.find((t) => t.id === topicId);
    const sub = topic?.subtopics.find((s) => s.id === subtopicId);
    const item = sub?.items.find((i) => i.id === itemId);
    if (!topic || !sub || !item) return;
    state.activeSheetContext = { type: "item", topicId, subtopicId, itemId };

    showSheet("Layer 3 • Principle Item", item.text, (container) => {
      const menu = document.createElement("div");
      menu.className = "sheet-menu";

      menu.appendChild(
        buildActionButton("Edit Text", EDIT_ICON, false, () => {
          showSheet("Edit Principle", sub.title, (c) => {
            c.appendChild(
              buildTextForm({
                label: "Principle Text",
                placeholder: "Enter principle text...",
                initialValue: item.text,
                multiline: true,
                onCancel: () => openItemSheet(topicId, subtopicId, itemId),
                onSave: (newText) => {
                  item.text = newText;
                  persistPrinciples();
                  closeSheet();
                  App.accordion.render();
                  ui.showToast("Principle updated");
                }
              })
            );
          });
        })
      );

      menu.appendChild(
        buildActionButton("Delete Item", TRASH_ICON, true, () => {
          showSheet("Confirm Deletion", sub.title, (c) => {
            c.appendChild(
              buildDeleteConfirm({
                message: `Delete this principle: "${item.text}"?`,
                confirmLabel: "Delete Item",
                onCancel: () => openItemSheet(topicId, subtopicId, itemId),
                onConfirm: () => {
                  sub.items = sub.items.filter((i) => i.id !== itemId);
                  persistPrinciples();
                  closeSheet();
                  App.accordion.render();
                  ui.showToast("Item deleted");
                }
              })
            );
          });
        })
      );

      container.appendChild(menu);
    });
  }

  function openNewTopicSheet() {
    const toneKeys = Object.keys(icons.TONES);
    const defaultTone = toneKeys[state.principles.length % toneKeys.length];
    const picker = buildAppearancePicker("compass", defaultTone);

    showSheet("Create Topic", "Add a New Layer 1 Topic", (container) => {
      container.appendChild(
        buildTextForm({
          label: "Topic Title",
          placeholder: "e.g., Relationships & Craft",
          saveLabel: "Save",
          extraEl: picker.element,
          onCancel: closeSheet,
          onSave: (title) => {
            const chosen = picker.getValue();
            const newTopic = {
              id: data.generateId("t"),
              title,
              icon: chosen.icon,
              tone: chosen.tone,
              subtopics: []
            };
            state.principles.push(newTopic);
            state.expandedTopicIds.add(newTopic.id);
            persistPrinciples();
            closeSheet();
            App.accordion.render();
            ui.showToast("New topic created");
            requestAnimationFrame(() => {
              const newCard = dom.topicsContainer.querySelector(`[data-topic-id="${newTopic.id}"]`);
              if (newCard) {
                newCard.scrollIntoView({ behavior: "smooth", block: "center" });
              }
            });
          }
        })
      );
    });
  }

  App.sheets = {
    closeSheet,
    openTopicSheet,
    openAddSubtopicSheet,
    openSubtopicSheet,
    openAddItemSheet,
    openItemSheet,
    openNewTopicSheet
  };
})(window.PrinciplesApp);
