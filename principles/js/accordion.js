((App) => {
  "use strict";

  const { state, dom, ui, icons } = App;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 18; // ~113.097

  function getFilteredTopics() {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) {
      return state.principles.map((topic) => ({ topic, forceOpen: false }));
    }

    const results = [];
    for (const topic of state.principles) {
      if (topic.title.toLowerCase().includes(q)) {
        results.push({ topic, forceOpen: true });
        continue;
      }

      const matchedSubtopics = [];
      for (const sub of topic.subtopics) {
        if (sub.title.toLowerCase().includes(q)) {
          matchedSubtopics.push(sub);
          continue;
        }
        const matchedItems = sub.items.filter((item) =>
          item.text.toLowerCase().includes(q)
        );
        if (matchedItems.length > 0) {
          matchedSubtopics.push({ ...sub, items: matchedItems });
        }
      }

      if (matchedSubtopics.length > 0) {
        results.push({
          topic: { ...topic, subtopics: matchedSubtopics },
          forceOpen: true
        });
      }
    }
    return results;
  }

  function updateSummaryAndToggle() {
    const totalTopics = state.principles.length;
    const totalSubtopics = state.principles.reduce((acc, t) => acc + t.subtopics.length, 0);
    const totalItems = state.principles.reduce(
      (acc, t) => acc + t.subtopics.reduce((sAcc, s) => sAcc + s.items.length, 0),
      0
    );

    const openCount = state.principles.filter((t) => state.expandedTopicIds.has(t.id)).length;
    const ratio = totalTopics > 0 ? openCount / totalTopics : 0;
    const offset = RING_CIRCUMFERENCE * (1 - ratio);

    if (dom.overviewRingProgress) {
      dom.overviewRingProgress.style.strokeDasharray = RING_CIRCUMFERENCE.toFixed(1);
      dom.overviewRingProgress.style.strokeDashoffset = offset.toFixed(1);
    }
    if (dom.overviewRingCount) {
      dom.overviewRingCount.textContent = String(totalTopics);
    }

    dom.overviewPill.textContent = `${ui.pluralize(totalTopics, "topic", "topics")} in playbook`;
    dom.statsText.textContent = `${ui.pluralize(totalSubtopics, "subtopic", "subtopics")} • ${ui.pluralize(totalItems, "principle", "principles")}`;

    const allOpen = totalTopics > 0 && openCount === totalTopics;
    const toggleLabel = allOpen ? "Collapse All" : "Expand All";
    dom.toggleAllText.textContent = toggleLabel;
    dom.toggleAllBtn.setAttribute("aria-pressed", String(allOpen));
    dom.toggleAllBtn.setAttribute("title", toggleLabel);

    updateReorderChrome();
  }

  const REORDER_LABELS = {
    topic: "Reordering topics — drag handles",
    subtopic: "Reordering subtopics — drag handles",
    item: "Reordering principles — drag handles"
  };

  function updateReorderChrome() {
    const isSearching = state.searchQuery.trim().length > 0;
    const activeMode = !isSearching ? state.reorderMode : null;
    const popoverOpen = dom.reorderPopover && !dom.reorderPopover.hidden;

    if (dom.reorderMenuBtn) {
      dom.reorderMenuBtn.classList.toggle("is-active", Boolean(state.reorderMode) || popoverOpen);
    }

    if (dom.reorderBanner && dom.reorderBannerText) {
      if (activeMode && REORDER_LABELS[activeMode]) {
        dom.reorderBanner.hidden = false;
        dom.reorderBannerText.textContent = REORDER_LABELS[activeMode];
      } else {
        dom.reorderBanner.hidden = true;
      }
    }

    if (dom.bottomHint) {
      if (activeMode === "topic") {
        dom.bottomHint.textContent = "Drag handles to reorder topics";
      } else if (activeMode === "subtopic") {
        dom.bottomHint.textContent = "Drag handles to reorder subtopics";
      } else if (activeMode === "item") {
        dom.bottomHint.textContent = "Drag handles to reorder principles";
      } else {
        dom.bottomHint.textContent = "Tap to edit • Use pencil to reorder";
      }
    }
  }

  function createDragHandle(type, label) {
    const handle = document.createElement("button");
    handle.type = "button";
    handle.className = `drag-handle ${type}-drag-handle`;
    handle.dataset.dragType = type;
    handle.setAttribute("aria-label", label);
    handle.title = "Drag to reorder";
    handle.appendChild(ui.createGripIcon(type === "topic" ? 16 : 14));
    return handle;
  }

  function renderEmptyState({ iconPaths, iconStrokeWidth, titleText, descText, btnClass, btnText, onClick }) {
    const emptyCard = document.createElement("div");
    emptyCard.className = "empty-state-card";

    const iconWrap = document.createElement("div");
    iconWrap.className = "empty-state-icon";
    iconWrap.appendChild(ui.createSvgIcon(iconPaths, 20, iconStrokeWidth));

    const title = document.createElement("h2");
    title.className = "empty-state-title";
    title.textContent = titleText;

    const desc = document.createElement("p");
    desc.className = "empty-state-desc";
    desc.textContent = descText;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = btnClass;
    btn.textContent = btnText;
    btn.addEventListener("click", onClick);

    emptyCard.append(iconWrap, title, desc, btn);
    dom.topicsContainer.appendChild(emptyCard);
  }

  function renderSubtopic(topic, sub, query, activeReorderMode) {
    const subBlock = document.createElement("div");
    subBlock.className = "subtopic-block";
    subBlock.dataset.topicId = topic.id;
    subBlock.dataset.subtopicId = sub.id;

    const node = document.createElement("span");
    node.className = "subtopic-node";
    node.setAttribute("aria-hidden", "true");

    const subHeaderWrap = document.createElement("div");
    subHeaderWrap.className = "subtopic-header-wrap";

    if (activeReorderMode === "subtopic" && topic.subtopics.length > 1) {
      subHeaderWrap.appendChild(createDragHandle("subtopic", `Reorder subtopic ${sub.title}`));
    }

    const subRow = document.createElement("button");
    subRow.type = "button";
    subRow.className = "subtopic-row";
    subRow.setAttribute("aria-label", `Edit or add items in ${sub.title}`);

    const subTitle = document.createElement("span");
    subTitle.className = "subtopic-title";
    ui.appendHighlightedText(subTitle, sub.title, query);

    const subRight = document.createElement("span");
    subRight.className = "subtopic-right";

    const miniCount = document.createElement("span");
    miniCount.className = "mini-count";
    miniCount.textContent = String(sub.items.length);

    const subMore = document.createElement("span");
    subMore.className = "leaf-more";
    subMore.appendChild(ui.createDotsIcon(14));

    subRight.append(miniCount, subMore);
    subRow.append(subTitle, subRight);
    subRow.addEventListener("click", () => App.sheets.openSubtopicSheet(topic.id, sub.id));

    subHeaderWrap.appendChild(subRow);
    subBlock.append(node, subHeaderWrap);

    if (sub.items.length > 0) {
      const itemsList = document.createElement("ul");
      itemsList.className = "items-list";
      itemsList.dataset.topicId = topic.id;
      itemsList.dataset.subtopicId = sub.id;

      sub.items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "leaf-item-row";
        li.dataset.topicId = topic.id;
        li.dataset.subtopicId = sub.id;
        li.dataset.itemId = item.id;

        if (activeReorderMode === "item" && sub.items.length > 1) {
          li.appendChild(createDragHandle("item", `Reorder principle: ${item.text}`));
        }

        const itemBtn = document.createElement("button");
        itemBtn.type = "button";
        itemBtn.className = "leaf-item-btn";
        itemBtn.setAttribute("aria-label", `Options for principle: ${item.text}`);

        const leafContent = document.createElement("span");
        leafContent.className = "leaf-content";

        const bullet = document.createElement("span");
        bullet.className = "leaf-bullet";
        bullet.setAttribute("aria-hidden", "true");

        const leafText = document.createElement("span");
        leafText.className = "leaf-text";
        ui.appendHighlightedText(leafText, item.text, query);

        leafContent.append(bullet, leafText);

        const leafMore = document.createElement("span");
        leafMore.className = "leaf-more";
        leafMore.appendChild(ui.createDotsIcon(14));

        itemBtn.append(leafContent, leafMore);
        itemBtn.addEventListener("click", () => App.sheets.openItemSheet(topic.id, sub.id, item.id));

        li.appendChild(itemBtn);
        itemsList.appendChild(li);
      });

      subBlock.appendChild(itemsList);
    } else {
      const addItemHint = document.createElement("button");
      addItemHint.type = "button";
      addItemHint.className = "inline-empty-btn";
      addItemHint.style.marginLeft = "14px";
      addItemHint.textContent = "+ Add principle item";
      addItemHint.addEventListener("click", () => App.sheets.openAddItemSheet(topic.id, sub.id));
      subBlock.appendChild(addItemHint);
    }

    return subBlock;
  }

  function render() {
    updateSummaryAndToggle();
    dom.topicsContainer.innerHTML = "";

    const q = state.searchQuery.trim();
    const isSearching = q.length > 0;
    const activeReorderMode = !isSearching ? state.reorderMode : null;
    const filtered = getFilteredTopics();

    if (state.principles.length === 0) {
      renderEmptyState({
        iconPaths: [{ d: "M12 5v14" }, { d: "M5 12h14" }],
        iconStrokeWidth: 2.2,
        titleText: "No principles yet",
        descText: "Start building your personal playbook by creating your first topic.",
        btnClass: "btn-primary-pill",
        btnText: "+ New Topic",
        onClick: () => App.sheets.openNewTopicSheet()
      });
      return;
    }

    if (filtered.length === 0) {
      renderEmptyState({
        iconPaths: [{ tag: "circle", cx: "11", cy: "11", r: "8" }, { d: "m21 21-4.3-4.3" }],
        iconStrokeWidth: 2,
        titleText: "No matching principles",
        descText: `Nothing matched "${q}". Try another keyword or clear your search.`,
        btnClass: "btn-secondary",
        btnText: "Clear Search",
        onClick: () => {
          state.searchQuery = "";
          dom.searchInput.value = "";
          dom.searchClearBtn.classList.remove("visible");
          render();
        }
      });
      return;
    }

    filtered.forEach(({ topic, forceOpen }, index) => {
      const isOpen = forceOpen || state.expandedTopicIds.has(topic.id);
      const appearance = icons.resolveTopicAppearance(topic, index);
      const displayTitle = icons.formatTopicDisplayTitle(topic.title) || topic.title;
      const itemCount = topic.subtopics.reduce((acc, s) => acc + s.items.length, 0);

      const topicItem = document.createElement("div");
      topicItem.className = "topic-item";
      topicItem.dataset.topicId = topic.id;

      if (activeReorderMode === "topic" && state.principles.length > 1) {
        topicItem.appendChild(createDragHandle("topic", `Reorder topic ${displayTitle}`));
      }

      const card = document.createElement("article");
      card.className = `topic-card${isOpen ? " is-open" : ""}`;
      card.dataset.topicId = topic.id;

      const header = document.createElement("div");
      header.className = "topic-header";

      const toggleArea = document.createElement("button");
      toggleArea.type = "button";
      toggleArea.className = "topic-toggle-area";
      toggleArea.setAttribute("aria-expanded", String(isOpen));
      toggleArea.setAttribute("aria-controls", `topic-body-${topic.id}`);

      const iconTile = document.createElement("span");
      iconTile.className = "topic-icon-tile";
      iconTile.style.backgroundColor = appearance.tone.bg;
      iconTile.style.color = appearance.tone.fg;
      iconTile.setAttribute("aria-hidden", "true");
      iconTile.appendChild(ui.createSvgIcon(appearance.icon.paths, 18, 1.9));

      const titleWrap = document.createElement("div");
      titleWrap.className = "topic-title-wrap";

      const h2 = document.createElement("h2");
      h2.className = "topic-title";
      ui.appendHighlightedText(h2, displayTitle, q);

      const meta = document.createElement("div");
      meta.className = "topic-meta";
      meta.textContent = `${ui.pluralize(topic.subtopics.length, "subtopic", "subtopics")} • ${ui.pluralize(itemCount, "principle", "principles")}`;

      titleWrap.append(h2, meta);
      toggleArea.append(iconTile, titleWrap);

      const actionsGroup = document.createElement("div");
      actionsGroup.className = "topic-actions-group";

      const topicOptionsBtn = document.createElement("button");
      topicOptionsBtn.type = "button";
      topicOptionsBtn.className = "options-trigger";
      topicOptionsBtn.setAttribute("aria-label", `Options for ${displayTitle}`);
      topicOptionsBtn.title = "Topic options";
      topicOptionsBtn.appendChild(ui.createDotsIcon(16));
      topicOptionsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        App.sheets.openTopicSheet(topic.id);
      });

      const chevronBtn = document.createElement("button");
      chevronBtn.type = "button";
      chevronBtn.className = "chevron-btn";
      chevronBtn.setAttribute("aria-label", isOpen ? `Collapse ${displayTitle}` : `Expand ${displayTitle}`);
      chevronBtn.appendChild(ui.createSvgIcon([{ d: "m6 9 6 6 6-6" }], 16, 2.2));

      const handleToggle = () => {
        if (ui.haptic) ui.haptic(6);
        if (state.expandedTopicIds.has(topic.id)) {
          state.expandedTopicIds.delete(topic.id);
          card.classList.remove("is-open", "is-just-opened");
          toggleArea.setAttribute("aria-expanded", "false");
          chevronBtn.setAttribute("aria-label", `Expand ${displayTitle}`);
        } else {
          state.expandedTopicIds.add(topic.id);
          card.classList.add("is-open", "is-just-opened");
          toggleArea.setAttribute("aria-expanded", "true");
          chevronBtn.setAttribute("aria-label", `Collapse ${displayTitle}`);
          bodyContent.addEventListener(
            "animationend",
            () => card.classList.remove("is-just-opened"),
            { once: true }
          );
        }
        updateSummaryAndToggle();
      };

      toggleArea.addEventListener("click", handleToggle);
      chevronBtn.addEventListener("click", handleToggle);

      actionsGroup.append(topicOptionsBtn, chevronBtn);
      header.append(toggleArea, actionsGroup);

      const bodyCollapse = document.createElement("div");
      bodyCollapse.className = "topic-body-collapse";
      bodyCollapse.id = `topic-body-${topic.id}`;

      const bodyInner = document.createElement("div");
      bodyInner.className = "topic-body-inner";

      const bodyContent = document.createElement("div");
      bodyContent.className = "topic-body-content";

      if (topic.subtopics.length === 0) {
        const addSubBtn = document.createElement("button");
        addSubBtn.type = "button";
        addSubBtn.className = "inline-empty-btn";
        addSubBtn.textContent = "+ Add first subtopic";
        addSubBtn.addEventListener("click", () => App.sheets.openAddSubtopicSheet(topic.id));
        bodyContent.appendChild(addSubBtn);
      } else {
        const subtopicsList = document.createElement("div");
        subtopicsList.className = "subtopics-list";
        subtopicsList.dataset.topicId = topic.id;
        topic.subtopics.forEach((sub) => {
          subtopicsList.appendChild(renderSubtopic(topic, sub, q, activeReorderMode));
        });
        bodyContent.appendChild(subtopicsList);
      }

      bodyInner.appendChild(bodyContent);
      bodyCollapse.appendChild(bodyInner);
      card.append(header, bodyCollapse);
      topicItem.appendChild(card);
      dom.topicsContainer.appendChild(topicItem);
    });
  }

  App.accordion = {
    updateSummaryAndToggle,
    updateReorderChrome,
    render
  };
})(window.PrinciplesApp);
