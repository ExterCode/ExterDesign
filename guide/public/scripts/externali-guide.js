/* externali ascii — design.externa.li guide enhancements.
   No dependencies, no build step. Progressively enhances the static HTML. */

const doc = document;

function qs(selector, root = doc) {
  return root.querySelector(selector);
}

function qsa(selector, root = doc) {
  return Array.from(root.querySelectorAll(selector));
}

function announce(message) {
  const region = qs("[data-ext-guide-announcer]");
  if (!region) return;
  region.textContent = "";
  window.setTimeout(() => {
    region.textContent = message;
  }, 30);
}

/* -------------------------------------------------------------------------- */
/* Code and token copy buttons                                                */
/* -------------------------------------------------------------------------- */

function fallbackCopy(text) {
  const area = doc.createElement("textarea");
  area.value = text;
  area.className = "ext-guide-clipboard-helper";
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.setAttribute("tabindex", "-1");
  doc.body.append(area);
  const selection = doc.getSelection();
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  area.select();
  let ok = false;
  try {
    ok = doc.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  if (selection && previousRange) {
    selection.removeAllRanges();
    selection.addRange(previousRange);
  }
  return ok;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the selection-based fallback */
    }
  }
  return fallbackCopy(text);
}

function initCopyButtons() {
  const buttons = qsa("[data-ext-guide-copy]");
  for (const button of buttons) {
    const originalLabel = button.textContent.trim();
    let resetTimer = 0;
    let busy = false;
    button.disabled = false;

    button.addEventListener("click", async () => {
      if (busy) return;
      const value = button.getAttribute("data-ext-guide-copy-value");
      let text = value || "";
      if (!value) {
        const block = button.closest("[data-ext-guide-code]");
        const code = block ? block.querySelector("pre code, pre") : null;
        text = code ? code.textContent : "";
      }
      if (!text) return;

      busy = true;
      const ok = await copyText(text);
      busy = false;
      window.clearTimeout(resetTimer);

      if (ok) {
        button.dataset.extGuideCopyState = "copied";
        button.textContent = "[ok] copied";
        announce("Copied to clipboard.");
      } else {
        button.dataset.extGuideCopyState = "error";
        button.textContent = "[!] copy failed";
        announce("Copy failed. Select the text and copy it manually.");
      }

      resetTimer = window.setTimeout(() => {
        delete button.dataset.extGuideCopyState;
        button.textContent = originalLabel;
      }, 2000);
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Mobile navigation drawer                                                   */
/* -------------------------------------------------------------------------- */

function initDrawer() {
  const drawer = doc.getElementById("ext-guide-menu");
  if (!drawer || typeof drawer.showModal !== "function") return;

  const openButtons = qsa("[data-ext-guide-menu-open]");
  if (!openButtons.length) return;
  let lastTrigger = null;

  for (const button of openButtons) {
    button.hidden = false;
    button.addEventListener("click", () => {
      if (drawer.open) return;
      lastTrigger = button;
      drawer.showModal();
      const closeButton = qs("[data-ext-guide-menu-close]", drawer);
      if (closeButton) closeButton.focus();
    });
  }

  for (const button of qsa("[data-ext-guide-menu-close]", drawer)) {
    button.addEventListener("click", () => drawer.close());
  }

  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });

  drawer.addEventListener("close", () => {
    if (lastTrigger && doc.contains(lastTrigger)) lastTrigger.focus();
    lastTrigger = null;
  });

  for (const link of qsa("a", drawer)) {
    link.addEventListener("click", () => {
      if (drawer.open) drawer.close();
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Table of contents scroll spy                                               */
/* -------------------------------------------------------------------------- */

function initToc() {
  const links = qsa("[data-ext-guide-toc-link]");
  if (!links.length) return;

  const byId = new Map();
  for (const link of links) {
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#")) continue;
    let id = href.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      /* keep the raw id */
    }
    const heading = doc.getElementById(id);
    if (!heading) continue;
    if (!byId.has(id)) byId.set(id, { id, heading, links: [] });
    byId.get(id).links.push(link);
  }

  const entries = Array.from(byId.values());
  if (!entries.length) return;

  let currentId = "";
  let ticking = false;

  function update() {
    ticking = false;
    const header = qs(".ext-guide-header");
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const offset = headerHeight + 96;
    let nextId = entries[0].id;
    for (const entry of entries) {
      if (entry.heading.getBoundingClientRect().top <= offset) {
        nextId = entry.id;
      } else {
        break;
      }
    }
    const scrollBottom =
      window.innerHeight + window.scrollY >=
      doc.documentElement.scrollHeight - 4;
    if (scrollBottom) nextId = entries[entries.length - 1].id;

    if (nextId !== currentId) {
      currentId = nextId;
      for (const entry of entries) {
        const active = entry.id === currentId;
        for (const link of entry.links) {
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
    }
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  update();

  for (const link of qsa(".ext-guide-toc-mobile a")) {
    link.addEventListener("click", () => {
      const details = link.closest("details");
      if (details) details.open = false;
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Component category filters                                                 */
/* -------------------------------------------------------------------------- */

function initFilters() {
  const form = qs("[data-ext-guide-filters]");
  if (!form) return;
  const checkboxes = qsa("[data-ext-guide-filter]", form);
  const cards = qsa("[data-ext-guide-card]");
  if (!checkboxes.length || !cards.length) return;

  const countEl = qs("[data-ext-guide-filter-count]");
  const emptyEl = qs("[data-ext-guide-filter-empty]");
  const resetButton = qs("[data-ext-guide-filter-reset]");
  const listEl = qs("[data-ext-guide-card-list]");
  const total = cards.length;

  form.hidden = false;

  function apply() {
    const selected = new Set(
      checkboxes.filter((box) => box.checked).map((box) => box.value),
    );
    let visible = 0;
    for (const card of cards) {
      const category = card.getAttribute("data-ext-guide-category") || "";
      const show = selected.size === 0 || selected.has(category);
      card.hidden = !show;
      if (show) visible += 1;
    }
    if (countEl) {
      countEl.textContent =
        selected.size === 0
          ? `${total} components`
          : `${visible} of ${total} components`;
    }
    if (emptyEl) emptyEl.hidden = visible !== 0;
    if (listEl) listEl.hidden = visible === 0;
    if (selected.size > 0) {
      announce(`${visible} of ${total} components shown.`);
    }
  }

  form.addEventListener("change", (event) => {
    if (event.target instanceof Element && event.target.matches("[data-ext-guide-filter]")) {
      apply();
    }
  });
  form.addEventListener("submit", (event) => event.preventDefault());

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      for (const box of checkboxes) box.checked = false;
      apply();
      announce("Filters cleared.");
      checkboxes[0].focus();
    });
  }

  apply();
}

/* -------------------------------------------------------------------------- */
/* Search dialog                                                              */
/* -------------------------------------------------------------------------- */

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function appendHighlighted(parent, text, tokens) {
  if (!text) return;
  const unique = Array.from(new Set(tokens.filter(Boolean))).sort(
    (a, b) => b.length - a.length,
  );
  if (!unique.length) {
    parent.append(doc.createTextNode(text));
    return;
  }
  const pattern = new RegExp(`(${unique.map(escapeRegExp).join("|")})`, "gi");
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) {
      parent.append(doc.createTextNode(text.slice(lastIndex, match.index)));
    }
    const mark = doc.createElement("mark");
    mark.textContent = match[0];
    parent.append(mark);
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) pattern.lastIndex += 1;
  }
  if (lastIndex < text.length) {
    parent.append(doc.createTextNode(text.slice(lastIndex)));
  }
}

function makeExcerpt(item, tokens) {
  const raw = (item.summary ? `${item.summary} ` : "") + (item.text || "");
  const source = raw.replace(/\s+/g, " ").trim();
  if (!source) return "";
  const lower = source.toLowerCase();
  let index = -1;
  for (const token of tokens) {
    const found = lower.indexOf(token.toLowerCase());
    if (found >= 0 && (index < 0 || found < index)) index = found;
  }
  const radius = 80;
  const limit = 190;
  if (index < 0) {
    return source.length > limit ? `${source.slice(0, limit).trim()}...` : source;
  }
  const start = Math.max(0, index - radius);
  const end = Math.min(source.length, start + limit);
  return `${start > 0 ? "..." : ""}${source.slice(start, end).trim()}${
    end < source.length ? "..." : ""
  }`;
}

function initSearch() {
  const dialog = doc.getElementById("ext-guide-search");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const input = qs("[data-ext-guide-search-input]", dialog);
  const form = qs("[data-ext-guide-search-form]", dialog);
  const results = qs("[data-ext-guide-search-results]", dialog);
  const status = qs("[data-ext-guide-search-status]", dialog);
  const empty = qs("[data-ext-guide-search-empty]", dialog);
  const emptyText = qs("[data-ext-guide-search-empty-text]", dialog);
  const clearButton = qs("[data-ext-guide-search-clear]", dialog);
  if (!input || !form || !results) return;

  const triggers = qsa("[data-ext-guide-search-open]");
  let indexState = "idle";
  let items = [];
  let options = [];
  let activeIndex = -1;
  let groupCounter = 0;

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  function setActive(index) {
    activeIndex = index;
    options.forEach((option, optionIndex) => {
      option.setAttribute(
        "aria-selected",
        optionIndex === index ? "true" : "false",
      );
    });
    if (index >= 0 && options[index]) {
      input.setAttribute("aria-activedescendant", options[index].id);
      options[index].scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function closeTransientState() {
    results.replaceChildren();
    options = [];
    activeIndex = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    if (empty) empty.hidden = true;
  }

  function scoreItem(item, tokens) {
    let score = 0;
    for (const token of tokens) {
      if (item.titleNorm.startsWith(token)) score += 24;
      else if (item.titleNorm.includes(token)) score += 14;
      if (item.headingsNorm.includes(token)) score += 8;
      if (item.urlNorm.includes(token)) score += 5;
      if (item.summaryNorm.includes(token)) score += 4;
      const hits = item.haystack.split(token).length - 1;
      score += Math.min(hits, 6);
    }
    return score;
  }

  function buildOption(item, rawTokens, optionIndex) {
    const option = doc.createElement("a");
    option.className = "ext-guide-search__option";
    option.id = `ext-guide-search-option-${optionIndex}`;
    option.href = item.url;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    option.setAttribute("tabindex", "-1");
    option.setAttribute("data-ext-guide-search-option", "");

    const head = doc.createElement("span");
    head.className = "ext-guide-search__option-head";

    const title = doc.createElement("span");
    title.className = "ext-guide-search__option-title";
    appendHighlighted(title, item.title, rawTokens);

    const url = doc.createElement("span");
    url.className = "ext-guide-search__option-url";
    url.textContent = item.url;

    head.append(title, url);

    const excerpt = doc.createElement("span");
    excerpt.className = "ext-guide-search__option-excerpt";
    appendHighlighted(excerpt, makeExcerpt(item, rawTokens), rawTokens);

    option.append(head, excerpt);
    return option;
  }

  function runSearch() {
    const query = input.value.trim();

    if (indexState === "loading" || indexState === "idle") {
      closeTransientState();
      setStatus("Loading search index...");
      return;
    }
    if (indexState === "error") {
      closeTransientState();
      setStatus(
        "Search index unavailable. Press Enter to open the full search page.",
      );
      return;
    }
    if (!query) {
      closeTransientState();
      setStatus(
        `${items.length} pages indexed. Type to search by title, heading, token, or rule.`,
      );
      return;
    }

    const rawTokens = query.split(/\s+/).filter(Boolean);
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    const matches = items
      .filter((item) => tokens.every((token) => item.haystack.includes(token)))
      .map((item) => ({ item, score: scoreItem(item, tokens) }))
      .sort((a, b) => b.score - a.score || a.item.order - b.item.order)
      .map((entry) => entry.item);

    if (!matches.length) {
      closeTransientState();
      if (empty) empty.hidden = false;
      if (emptyText) {
        emptyText.textContent = `No page matches "${query}". Try another page title, heading, token, or rule.`;
      }
      setStatus(`No results for "${query}".`);
      return;
    }

    if (empty) empty.hidden = true;
    const fragment = doc.createDocumentFragment();
    const groups = new Map();
    for (const item of matches) {
      const section = item.section || "Guide";
      if (!groups.has(section)) groups.set(section, []);
      groups.get(section).push(item);
    }

    let optionIndex = 0;
    groupCounter = 0;
    for (const [section, list] of groups) {
      groupCounter += 1;
      const group = doc.createElement("div");
      group.className = "ext-guide-search__group";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", section);

      const title = doc.createElement("p");
      title.className = "ext-guide-search__group-title";
      title.setAttribute("aria-hidden", "true");
      title.textContent = section;
      group.append(title);

      for (const item of list) {
        group.append(buildOption(item, rawTokens, optionIndex));
        optionIndex += 1;
      }
      fragment.append(group);
    }

    results.replaceChildren(fragment);
    options = qsa("[data-ext-guide-search-option]", results);
    activeIndex = -1;
    input.setAttribute("aria-expanded", "true");
    input.removeAttribute("aria-activedescendant");
    setStatus(
      `${matches.length} result${matches.length === 1 ? "" : "s"} for "${query}". Use arrow keys to choose.`,
    );
  }

  function loadIndex() {
    if (indexState === "loading" || indexState === "ready") return;
    indexState = "loading";
    runSearch();
    fetch("/search-index.json", { credentials: "same-origin" })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid search index");
        items = data.map((entry, order) => {
          const titleNorm = normalize(entry.title);
          const headingsNorm = normalize((entry.headings || []).join(" "));
          const urlNorm = normalize(entry.url);
          const summaryNorm = normalize(entry.summary);
          const bodyNorm = normalize(entry.text);
          return {
            ...entry,
            order,
            titleNorm,
            headingsNorm,
            urlNorm,
            summaryNorm,
            haystack: [
              titleNorm,
              normalize(entry.section),
              headingsNorm,
              urlNorm,
              summaryNorm,
              bodyNorm,
            ].join(" "),
          };
        });
        indexState = "ready";
        runSearch();
      })
      .catch(() => {
        indexState = "error";
        runSearch();
      });
  }

  function openSearch() {
    if (dialog.open) return;
    if (indexState === "error") indexState = "idle";
    dialog.showModal();
    loadIndex();
    window.requestAnimationFrame(() => {
      input.focus();
      if (input.value) input.select();
    });
  }

  for (const trigger of triggers) {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openSearch();
    });
  }

  for (const closeButton of qsa("[data-ext-guide-search-close]", dialog)) {
    closeButton.addEventListener("click", () => dialog.close());
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  input.addEventListener("input", runSearch);

  input.addEventListener("keydown", (event) => {
    if (!options.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((activeIndex + 1) % options.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(
        activeIndex < 0
          ? options.length - 1
          : (activeIndex - 1 + options.length) % options.length,
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(options.length - 1);
    }
  });

  form.addEventListener("submit", (event) => {
    if (indexState !== "ready") return;
    event.preventDefault();
    const query = input.value.trim();
    if (!query) {
      window.location.assign("/search/");
      return;
    }
    const target = options[activeIndex] || options[0];
    if (target) window.location.assign(target.href);
  });

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      input.value = "";
      runSearch();
      input.focus();
    });
  }

  doc.addEventListener("keydown", (event) => {
    if (event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    const editable =
      target instanceof Element &&
      (target.closest(
        "input, textarea, select, [contenteditable='true'], [contenteditable='']",
      ) !== null);
    if (editable) return;
    if (event.key === "/" && !dialog.open) {
      event.preventDefault();
      openSearch();
    }
  });
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

for (const init of [
  initCopyButtons,
  initDrawer,
  initToc,
  initFilters,
  initSearch,
]) {
  try {
    init();
  } catch (error) {
    console.error("externali guide:", error);
  }
}
