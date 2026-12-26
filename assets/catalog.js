"use strict";

const themeToggle = document.getElementById("themeToggle");
const siteSettings = document.getElementById("siteSettings");
const sitePreferences = document.getElementById("sitePreferences");
const themeSelect = document.getElementById("themeSelect");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("fm1-theme", theme);
  if (themeSelect) themeSelect.value = theme;
}

if (themeSelect) {
  themeSelect.value = document.documentElement.dataset.theme || "dark";
  themeSelect.addEventListener("change", () => setTheme(themeSelect.value));
}

if (siteSettings && sitePreferences) {
  siteSettings.addEventListener("click", () => {
    if (themeSelect) themeSelect.value = document.documentElement.dataset.theme || "dark";
    sitePreferences.showModal();
  });
  sitePreferences.addEventListener("click", (event) => {
    if (event.target === sitePreferences) sitePreferences.close();
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current === "light" ? "dark" : "light");
  });
}

const docsSidebar = document.getElementById("docsSidebar");
const docsNav = document.getElementById("docsNav");
if (docsSidebar && docsNav) {
  const headings = Array.from(document.querySelectorAll("main h2, main h3"));
  if (headings.length) {
    const list = document.createElement("ul");
    const usedIds = new Set(Array.from(document.querySelectorAll("[id]"), (el) => el.id));
    for (const h of headings) {
      if (!h.id) {
        let base = h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
        let id = base;
        let i = 2;
        while (usedIds.has(id)) id = `${base}-${i++}`;
        h.id = id;
        usedIds.add(id);
      }
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#${h.id}`;
      a.textContent = h.textContent.trim();
      if (h.tagName === "H3") a.className = "depth-3";
      li.append(a);
      list.append(li);
    }
    docsNav.append(list);
    docsSidebar.hidden = false;
  }
}

const openSearch = document.getElementById("openSearch");
const searchModifier = document.getElementById("searchModifier");
const docsSearch = document.getElementById("docsSearch");
const searchQuery = document.getElementById("searchQuery");
const searchStatus = document.getElementById("searchStatus");
const searchResults = document.getElementById("searchResults");

if (searchModifier && !/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
  searchModifier.textContent = "Ctrl";
}

if (openSearch && docsSearch && searchQuery && searchStatus && searchResults) {
  const searchItems = [];
  let currentSection = document.querySelector("main h1")?.textContent.trim() || document.title;

  for (const el of document.querySelectorAll("main h2, main h3, main tbody tr, main p, main li")) {
    if (el.tagName === "H2" || el.tagName === "H3") {
      currentSection = el.textContent.trim();
      if (el.id) {
        searchItems.push({
          title: currentSection,
          meta: "Section",
          text: currentSection.toLowerCase(),
          target: el,
        });
      }
      continue;
    }
    if (el.tagName === "TR") {
      const name = el.cells[1]?.querySelector("strong")?.textContent || el.cells[1]?.textContent || el.cells[0]?.textContent || "";
      const text = el.textContent.replace(/\s+/g, " ").trim();
      if (text) {
        searchItems.push({
          title: name.trim() || text.slice(0, 60),
          meta: `${currentSection} · ${text.slice(0, 110)}`,
          text: text.toLowerCase(),
          target: el,
        });
      }
      continue;
    }
    if (el.closest("table")) continue;
    const text = el.textContent.replace(/\s+/g, " ").trim();
    if (text.length > 20) {
      searchItems.push({
        title: text.slice(0, 72) + (text.length > 72 ? "…" : ""),
        meta: currentSection,
        text: text.toLowerCase(),
        target: el,
      });
    }
  }

  function renderSearch() {
    const terms = searchQuery.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    searchResults.innerHTML = "";
    if (!terms.length) {
      searchStatus.textContent = `${searchItems.length} searchable items on this page.`;
      return;
    }
    const matches = searchItems.filter((item) => terms.every((t) => item.text.includes(t))).slice(0, 30);
    searchStatus.textContent = matches.length ? `Showing ${matches.length} result${matches.length === 1 ? "" : "s"}` : "No matching results.";
    for (const item of matches) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#";
      a.textContent = item.title;
      const small = document.createElement("small");
      small.textContent = item.meta;
      a.append(small);
      a.addEventListener("click", (event) => {
        event.preventDefault();
        docsSearch.close();
        item.target.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      li.append(a);
      searchResults.append(li);
    }
  }

  function triggerSearch() {
    docsSearch.showModal();
    searchQuery.focus();
    searchQuery.select();
    renderSearch();
  }

  openSearch.addEventListener("click", triggerSearch);
  searchQuery.addEventListener("input", renderSearch);
  docsSearch.addEventListener("click", (event) => {
    if (event.target === docsSearch) docsSearch.close();
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (docsSearch.open) docsSearch.close();
      else triggerSearch();
    }
  });
}

const groups = [];
let heading;
for (const element of document.querySelectorAll("main h2, main h3, main h4, main table")) {
  if (element.tagName !== "TABLE") {
    heading = element;
    continue;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "table-scroll";
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  const category = heading?.textContent.trim() || "Catalog";
  wrapper.setAttribute("aria-label", category);
  element.before(wrapper);
  wrapper.append(element);

  const body = element.tBodies[0];
  if (element.tHead?.rows[0]?.cells[0]?.textContent.trim() !== "#" || !body) continue;

  const entries = Array.from(body.rows, (row) => {
    const name = row.cells[1]?.querySelector("strong")?.textContent || row.cells[1]?.textContent || "";
    const links = Array.from(row.querySelectorAll("a"), (link) => link.getAttribute("href"));
    return { row, name: name.trim(), text: [row.textContent, ...links].join(" ").toLowerCase() };
  });
  groups.push({ category, wrapper, body, entries });
}

if (groups.length) {
  const form = document.querySelector("#catalog-controls").content.firstElementChild.cloneNode(true);
  const { query, category, sort } = form.elements;
  const count = form.querySelector("[role=status]");
  const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
  const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

  for (const name of new Set(groups.map((group) => group.category))) {
    category.add(new Option(name, name));
  }

  function update() {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;

    for (const group of groups) {
      const selected = !category.value || group.category === category.value;
      const entries = [...group.entries];
      if (sort.value !== "original") {
        const direction = sort.value === "asc" ? 1 : -1;
        entries.sort((a, b) => direction * collator.compare(a.name, b.name));
      }

      let matches = 0;
      for (const entry of entries) {
        const visible = selected && terms.every((term) => entry.text.includes(term));
        entry.row.hidden = !visible;
        group.body.append(entry.row);
        if (visible) matches++;
      }
      group.wrapper.hidden = matches === 0;
      shown += matches;
    }

    count.textContent = shown ? `Showing ${shown} of ${total} entries` : "No matching entries.";
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", update);
  form.addEventListener("reset", () => queueMicrotask(update));
  document.querySelector("main").prepend(form);
  update();
}
