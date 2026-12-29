/**
 * Projects page: search, filters, sort, commit activity and stars of the repository list.
 * The rows themselves are written in projects.html.
 */
(function () {
  "use strict";

  const list = document.getElementById("repoList");
  if (!list) return;

  const GITHUB_REPOS_URL = "https://api.github.com/users/Sama-ndari/repos?per_page=100&type=owner";
  const CACHE_KEY = "sama-github-repos-v2";
  const CACHE_TTL_MS = 60 * 60 * 1000;
  const HOUR_MS = 60 * 60 * 1000;
  const DAY_MS = 24 * HOUR_MS;
  const RECENT_DAYS = 30;
  const GRAPH = { width: 155, height: 30, top: 4, base: 28 };
  const DEFAULTS = { query: "", type: "All", language: "All", status: "All", sort: "Featured" };

  const rows = Array.from(list.querySelectorAll(".repo-row"));
  const searchInput = document.getElementById("repoSearch");
  const results = document.getElementById("repoResults");
  const emptyState = document.getElementById("repoEmpty");
  const activity = (window.SAMA_REPO_ACTIVITY && window.SAMA_REPO_ACTIVITY.repos) || {};
  const state = { ...DEFAULTS };
  /** Stars and last push by repository name, once GitHub has answered. */
  let liveRepos = {};

  /* ----- Dates, stars and activity ----- */

  function locale() {
    return getLang() === "fr" ? "fr" : "en";
  }

  function lastPush(row) {
    const known = [activity[row.dataset.repo]?.pushed, liveRepos[row.dataset.repo]?.pushed];
    return Math.max(0, ...known.filter(Boolean).map((date) => Date.parse(date)));
  }

  /** "2 days ago" for a recent push, the full date after a month. */
  function updatedLabel(time) {
    const age = Math.max(0, Date.now() - time);
    if (age < RECENT_DAYS * DAY_MS) {
      const relative = new Intl.RelativeTimeFormat(locale(), { numeric: "auto" });
      const when = age < DAY_MS
        ? relative.format(-Math.max(1, Math.round(age / HOUR_MS)), "hour")
        : relative.format(-Math.round(age / DAY_MS), "day");
      return t("repo_updated").replace("{when}", when);
    }
    const date = new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short", year: "numeric" });
    return t("repo_updated_on").replace("{date}", date.format(new Date(time)));
  }

  function metaItem(row, name) {
    const meta = row.querySelector(".repo-row__meta");
    let item = meta.querySelector(`[data-meta="${name}"]`);
    if (!item) {
      item = document.createElement("span");
      item.dataset.meta = name;
      meta.appendChild(item);
    }
    return item;
  }

  /** Number of stars next to the star button, only for repositories that have some. */
  function paintStars(row) {
    const link = row.querySelector(".repo-star__link");
    if (!link) return;
    const repo = row.dataset.stars;
    const stars = liveRepos[repo]?.stars ?? activity[repo]?.stars ?? 0;
    link.querySelector(".repo-star__count")?.remove();
    if (!stars) return;
    const count = document.createElement("span");
    count.className = "repo-star__count";
    count.textContent = new Intl.NumberFormat(locale()).format(stars);
    count.title = t(stars === 1 ? "repo_stars_one" : "repo_stars_count").replace("{count}", String(stars));
    link.appendChild(count);
  }

  function paintMeta(row) {
    paintStars(row);
    const time = lastPush(row);
    if (time) metaItem(row, "updated").textContent = updatedLabel(time);
  }

  /** Commits of the last 52 weeks, drawn like the small curve of a GitHub repository list. */
  function paintGraph(row) {
    const host = row.querySelector(".repo-row__graph");
    const weeks = activity[row.dataset.repo]?.weeks;
    if (!host || !weeks) return;
    if (host.firstElementChild) {
      // Already drawn: only its label follows the language, the curve must not start again.
      host.firstElementChild.setAttribute("aria-label", t("repo_graph_aria"));
      return;
    }
    const highest = Math.max(...weeks, 1);
    const points = weeks.map((commits, index) => {
      const x = (index * GRAPH.width) / (weeks.length - 1);
      const y = GRAPH.base - (commits / highest) * (GRAPH.base - GRAPH.top);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const gradientId = `graph-${row.id}`;
    host.innerHTML =
      `<svg viewBox="0 0 ${GRAPH.width} ${GRAPH.height}" role="img">` +
      `<defs><linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="0" y1="${GRAPH.base}" x2="0" y2="0">` +
      '<stop offset="0" class="is-low"/><stop offset=".35" class="is-mid"/><stop offset="1" class="is-high"/>' +
      `</linearGradient></defs><polyline pathLength="1" points="${points.join(" ")}" stroke="url(#${gradientId})"/></svg>`;
    host.firstChild.setAttribute("aria-label", t("repo_graph_aria"));
  }

  function readCache() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY));
      return saved && Date.now() - saved.time < CACHE_TTL_MS ? saved.repos : null;
    } catch (_error) {
      return null; // Storage blocked or damaged: ask GitHub again.
    }
  }

  function writeCache(repos) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), repos }));
    } catch (_error) {
      /* Private mode or full storage: the list works without the cache. */
    }
  }

  async function fetchLiveRepos() {
    const cached = readCache();
    if (cached) return cached;
    const response = await fetch(GITHUB_REPOS_URL, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(`GitHub repositories: ${response.status}`);
    const repos = {};
    (await response.json()).forEach((repo) => {
      repos[repo.name.toLowerCase()] = { stars: repo.stargazers_count, pushed: repo.pushed_at };
    });
    writeCache(repos);
    return repos;
  }

  /* ----- Descriptions ----- */

  function setExpanded(row, isExpanded) {
    const button = row.querySelector(".repo-row__more");
    row.classList.toggle("is-expanded", isExpanded);
    button.setAttribute("aria-expanded", String(isExpanded));
    button.textContent = t(isExpanded ? "repo_less" : "repo_more");
  }

  /** The button is only useful when the text is cut. */
  function refreshMoreButton(row) {
    if (row.hidden) return;
    const isExpanded = row.classList.contains("is-expanded");
    const desc = row.querySelector(".repo-row__desc");
    row.classList.remove("is-expanded");
    const isCut = desc.scrollHeight > desc.clientHeight + 1;
    row.querySelector(".repo-row__more").hidden = !isCut;
    setExpanded(row, isExpanded && isCut);
  }

  /* ----- Search, filters and sort ----- */

  function matches(row, filters = state) {
    if (filters.type !== "All" && row.dataset.type !== filters.type) return false;
    if (filters.language !== "All" && row.dataset.language !== filters.language) return false;
    if (filters.status !== "All" && row.dataset.status !== filters.status) return false;
    return row.textContent.toLowerCase().includes(filters.query.toLowerCase());
  }

  function repoName(row) {
    return row.querySelector(".repo-row__name a").textContent;
  }

  function sortedRows() {
    if (state.sort === "Name") return [...rows].sort((a, b) => repoName(a).localeCompare(repoName(b)));
    if (state.sort === "Updated") return [...rows].sort((a, b) => lastPush(b) - lastPush(a));
    return rows;
  }

  function optionLabel(kind, value) {
    const option = document.querySelector(`[data-filter="${kind}"] [data-value="${value}"]`);
    return (option.querySelector("[data-i18n]") ?? option).textContent;
  }

  function paintResults(count) {
    const active = [
      state.query && `"${state.query}"`,
      state.type !== "All" && optionLabel("type", state.type),
      state.language !== "All" && optionLabel("language", state.language),
      state.status !== "All" && optionLabel("status", state.status)
    ].filter(Boolean);
    results.hidden = !active.length || count === 0;
    const label = t(count === 1 ? "repo_results_one" : "repo_results_many").replace("{count}", String(count));
    document.getElementById("repoResultsText").textContent = `${label} ${active.join(", ")}`;
    emptyState.hidden = count > 0;
  }

  function paintList() {
    let count = 0;
    sortedRows().forEach((row) => {
      row.hidden = !matches(row);
      if (!row.hidden) count += 1;
      list.appendChild(row);
      refreshMoreButton(row);
    });
    document.querySelectorAll("[data-filter] [data-value]").forEach((option) => {
      const kind = option.closest("[data-filter]").dataset.filter;
      option.setAttribute("aria-pressed", String(state[kind] === option.dataset.value));
    });
    paintResults(count);
    paintSideCounts();
  }

  function setFilters(changes) {
    Object.assign(state, changes);
    if (searchInput.value.trim() !== state.query) searchInput.value = state.query;
    paintList();
  }

  /**
   * Filters after a click on an option. The active option is removed when clicked again.
   * A project status starts a new list, so that its number is always the number of projects shown.
   */
  function filtersAfter(option) {
    const kind = option.closest("[data-filter]").dataset.filter;
    const value = option.dataset.value;
    const next = { [kind]: state[kind] === value ? DEFAULTS[kind] : value };
    return kind === "status" ? { ...DEFAULTS, sort: state.sort, ...next } : next;
  }

  function chooseOption(option) {
    setFilters(filtersAfter(option));
    if (option.closest(".projects-side")) searchInput.scrollIntoView({ block: "center" });
  }

  /** Number of projects that each status and language of the side column shows once chosen. */
  function paintSideCounts() {
    document.querySelectorAll(".projects-side [data-filter] [data-value]").forEach((option) => {
      const kind = option.closest("[data-filter]").dataset.filter;
      const value = option.dataset.value;
      const others = kind === "status" ? DEFAULTS : state;
      const count = rows.filter((row) => matches(row, { ...others, [kind]: value })).length;
      option.querySelector("b").textContent = String(count);
      option.disabled = count === 0 && state[kind] !== value;
      const segment = document.querySelector(`.projects-side__bar [data-lang="${value}"]`);
      if (!segment) return;
      segment.style.flexGrow = String(count);
      segment.hidden = count === 0;
    });
  }

  function clearFilters() {
    setFilters({ ...DEFAULTS, sort: state.sort });
  }

  /* ----- Menus and buttons ----- */

  function closeMenus(except) {
    document.querySelectorAll(".repo-menu-wrap.is-open").forEach((wrap) => {
      if (wrap === except) return;
      wrap.classList.remove("is-open");
      wrap.querySelector("[data-menu-toggle]").setAttribute("aria-expanded", "false");
    });
  }

  function toggleMenu(button) {
    const wrap = button.parentElement;
    closeMenus(wrap);
    button.setAttribute("aria-expanded", String(wrap.classList.toggle("is-open")));
  }

  async function copyAddress(button) {
    let feedback = "repo_menu_copied";
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
    } catch (_error) {
      feedback = "repo_menu_copy_failed"; // Clipboard refused by the browser.
    }
    button.textContent = t(feedback);
    window.setTimeout(() => {
      button.textContent = t("repo_menu_copy");
      closeMenus();
    }, 1400);
  }

  function onClick(event) {
    const button = event.target.closest("button");
    if (button?.dataset.copy) return void copyAddress(button);
    if (button?.matches("[data-menu-toggle]")) return toggleMenu(button);
    closeMenus();
    if (!button) return;
    if (button.matches(".repo-row__more")) {
      setExpanded(button.closest(".repo-row"), button.getAttribute("aria-expanded") !== "true");
    } else if (button.matches("[data-topic]")) {
      setFilters({ query: button.textContent });
      searchInput.scrollIntoView({ block: "center" });
    } else if (button.dataset.value) {
      chooseOption(button);
    }
  }

  function initNewRepoJoke() {
    const dialog = document.getElementById("repoNewJoke");
    if (!dialog || typeof dialog.showModal !== "function") return;
    document.getElementById("repoNewBtn").addEventListener("click", () => dialog.showModal());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("button")) dialog.close();
    });
  }

  /** Opened from the command palette or a projects.html#proj_..._title link. */
  function revealProject(key) {
    const row = rows.find((candidate) => candidate.id === key);
    if (!row) return false;
    clearFilters();
    if (window.location.hash !== `#${key}`) window.location.hash = key;
    row.scrollIntoView({ block: "center" });
    row.classList.add("is-highlighted");
    window.setTimeout(() => row.classList.remove("is-highlighted"), 2200);
    return true;
  }

  /** Dates, buttons and results depend on the language. */
  function refresh() {
    rows.forEach((row) => {
      paintMeta(row);
      paintGraph(row);
    });
    paintList();
  }

  function init() {
    refresh();
    window.SamaMotion.revealOnce(Array.from(list.querySelectorAll(".repo-row__graph")));
    initNewRepoJoke();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenus();
    });
    searchInput.addEventListener("input", () => setFilters({ query: searchInput.value.trim() }));
    document.getElementById("repoClear").addEventListener("click", clearFilters);
    document.getElementById("repoEmptyClear").addEventListener("click", clearFilters);
    document.getElementById("repoEmptyAi").addEventListener("click", () => setFilters({ ...DEFAULTS, type: "AI" }));
    window.addEventListener("resize", () => rows.forEach(refreshMoreButton));
    window.addEventListener("hashchange", () => revealProject(window.location.hash.slice(1)));
    if (window.location.hash) revealProject(window.location.hash.slice(1));
    fetchLiveRepos()
      .then((repos) => {
        liveRepos = repos;
        refresh();
      })
      .catch(() => {
        /* GitHub refused or offline: the saved dates and curves stay on screen. */
      });
  }

  window.refreshProjectsList = refresh;
  window.revealProjectCommandTarget = revealProject;
  document.addEventListener("DOMContentLoaded", init);
})();
