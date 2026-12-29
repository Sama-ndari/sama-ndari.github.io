/**
 * Home page: the heartbeat that becomes the commit curve, live labels and testimonials.
 * Uses the commits saved in repo-activity.js. Load after main.js.
 */
(function () {
  "use strict";

  const LINE = { width: 1240, height: 120, base: 88, turn: 430, top: 74 };
  /** One heartbeat: x and y distances from its start. */
  const BEAT = [
    [0, 0], [14, -7], [24, 0], [33, 0], [38, 9], [46, -70], [54, 24], [60, 0], [76, 0], [90, -12], [104, 0]
  ];
  const BEAT_START = 24;
  const BEAT_GAP = 136;
  const CODE_START = 30;

  const pulseEl = document.getElementById("homePulse");
  const countEl = document.getElementById("homePulseCount");
  const allProjectsEl = document.getElementById("homeAllProjects");
  const tabs = [...document.querySelectorAll('.home-quotes [role="tab"]')];
  if (!pulseEl || !countEl || !allProjectsEl) return;

  /** Public commits of all repositories, week by week. */
  function commitsPerWeek() {
    const repos = Object.values(window.SAMA_REPO_ACTIVITY?.repos ?? {});
    const length = Math.max(0, ...repos.map((repo) => repo.weeks.length));
    return Array.from({ length }, (_item, week) => repos.reduce((sum, repo) => sum + (repo.weeks[week] || 0), 0));
  }

  function heartbeatPoints() {
    const points = [[0, LINE.base]];
    for (let start = BEAT_START; start < LINE.turn - BEAT_GAP + BEAT_START; start += BEAT_GAP) {
      BEAT.forEach(([x, y]) => points.push([start + x, LINE.base + y]));
    }
    points.push([LINE.turn, LINE.base]);
    return points;
  }

  /** Square roots keep the quiet weeks visible next to the busy ones. */
  function commitPoints(weeks) {
    const highest = Math.sqrt(Math.max(...weeks, 1));
    const start = LINE.turn + CODE_START;
    return weeks.map((commits, index) => [
      start + (index * (LINE.width - start)) / Math.max(1, weeks.length - 1),
      LINE.base - (Math.sqrt(commits) / highest) * LINE.top
    ]);
  }

  function paintPulse(weeks) {
    const points = [...heartbeatPoints(), ...commitPoints(weeks)]
      .map((point) => point.map((value) => value.toFixed(1)).join(","))
      .join(" ");
    pulseEl.innerHTML =
      `<svg viewBox="0 0 ${LINE.width} ${LINE.height}" preserveAspectRatio="none" role="img">` +
      `<defs><linearGradient id="homePulseColor" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${LINE.width}" y2="0">` +
      '<stop offset=".31" class="is-care"/><stop offset=".42" class="is-software"/>' +
      '<stop offset=".62" class="is-software"/><stop offset=".8" class="is-ai"/></linearGradient></defs>' +
      `<polyline points="${points}" stroke="url(#homePulseColor)" vector-effect="non-scaling-stroke"/></svg>`;
  }

  function paintLabels(weeks) {
    const commits = weeks.reduce((sum, value) => sum + value, 0);
    countEl.textContent = t("home_pulse_count").replace("{count}", String(commits));
    pulseEl.firstElementChild.setAttribute("aria-label", t("home_pulse_aria"));
    allProjectsEl.textContent = t("home_all_projects").replace("{count}", String(window.SAMA_PROJECT_COUNT));
  }

  function selectQuote(tab) {
    tabs.forEach((item) => {
      const isSelected = item === tab;
      item.setAttribute("aria-selected", String(isSelected));
      item.tabIndex = isSelected ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden = !isSelected;
    });
  }

  function onQuoteKey(event) {
    const steps = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(tabs.indexOf(event.currentTarget) + step + tabs.length) % tabs.length];
    selectQuote(next);
    next.focus();
  }

  const weeks = commitsPerWeek();
  paintPulse(weeks);
  paintLabels(weeks);
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectQuote(tab));
    tab.addEventListener("keydown", onQuoteKey);
  });

  // Called by the language button in main.js.
  window.refreshHomePage = () => paintLabels(weeks);
})();
