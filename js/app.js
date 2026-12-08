(() => {
  const input = document.querySelector("#premiumInput");
  const panel = document.querySelector("#searchPanel");
  const clearButton = document.querySelector("#clearQuery");
  const shortcut = document.querySelector("#shortcut");
  const suggestions = document.querySelector("#suggestions");
  const recentList = document.querySelector("#recentList");
  const clearRecent = document.querySelector("#clearRecent");
  const feedback = document.querySelector("#feedback");
  const basicInput = document.querySelector("#basicInput");
  const suggestionValues = ["HTML", "Dashboard", "Search Bar", "Glassmorphism"];
  let recent = ["Dashboard", "HTML"];
  let activeIndex = -1;

  function renderRecent() {
    recentList.replaceChildren();
    if (!recent.length) {
      const empty = document.createElement("span");
      empty.className = "empty-recent";
      empty.textContent = "No recent searches";
      recentList.append(empty);
      return;
    }
    recent.forEach((term, index) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "recent-chip" + (index === 0 ? " active" : "");
      chip.textContent = term;
      chip.addEventListener("click", () => selectTerm(term));
      recentList.append(chip);
    });
  }

  function openPanel() {
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
  function closePanel() {
    panel.hidden = true;
    input.setAttribute("aria-expanded", "false");
    activeIndex = -1;
    suggestions.querySelectorAll('[role="option"]').forEach(item => item.setAttribute("aria-selected", "false"));
  }
  function selectTerm(term) {
    input.value = term;
    clearButton.hidden = false;
    openPanel();
    saveRecent(term);
    feedback.textContent = `Selected: ${term}`;
    input.focus();
  }
  function saveRecent(term) {
    const clean = term.trim();
    if (!clean) return;
    recent = [clean, ...recent.filter(item => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    renderRecent();
  }
  function updateSuggestions() {
    const query = input.value.trim().toLowerCase();
    const items = [...suggestions.querySelectorAll('[role="option"]')];
    let visibleCount = 0;
    items.forEach(item => {
      const match = !query || item.dataset.value.toLowerCase().includes(query);
      item.hidden = !match;
      item.setAttribute("aria-selected", "false");
      if (match) visibleCount++;
    });
    activeIndex = -1;
    const label = suggestions.closest(".panel-section").querySelector(".section-label");
    label.textContent = visibleCount ? "SUGGESTIONS" : "NO MATCHING SUGGESTIONS";
  }

  suggestions.querySelectorAll("button[data-value]").forEach(button => {
    button.addEventListener("click", () => selectTerm(button.dataset.value));
  });
  input.addEventListener("focus", () => { openPanel(); updateSuggestions(); });
  input.addEventListener("input", () => {
    clearButton.hidden = !input.value;
    feedback.textContent = "";
    openPanel();
    updateSuggestions();
  });
  input.addEventListener("keydown", event => {
    const visible = [...suggestions.querySelectorAll('[role="option"]:not([hidden])')];
    if (event.key === "ArrowDown" && visible.length) {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % visible.length;
    } else if (event.key === "ArrowUp" && visible.length) {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + visible.length) % visible.length;
    } else if (event.key === "Enter") {
      event.preventDefault();
      const selected = activeIndex >= 0 ? visible[activeIndex]?.dataset.value : input.value;
      if (selected) selectTerm(selected);
    } else if (event.key === "Escape") {
      closePanel();
    } else return;
    visible.forEach((item, index) => item.setAttribute("aria-selected", String(index === activeIndex)));
  });
  clearButton.addEventListener("click", () => {
    input.value = "";
    clearButton.hidden = true;
    feedback.textContent = "";
    updateSuggestions();
    openPanel();
    input.focus();
  });
  shortcut.addEventListener("click", () => input.focus());
  clearRecent.addEventListener("click", () => {
    recent = [];
    renderRecent();
    feedback.textContent = "Recent searches cleared";
  });
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      input.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest("#searchWidget")) closePanel();
  });
  basicInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && basicInput.value.trim()) {
      basicInput.blur();
    }
  });
  renderRecent();
})();