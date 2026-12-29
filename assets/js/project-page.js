/**
 * Project pages: highlight the tab of the section being read.
 */
(function () {
  "use strict";

  const nav = document.querySelector("[data-pj-sections]");
  if (!nav) return;

  const entries = Array.from(nav.querySelectorAll('a[href^="#"]'))
    .map((tab) => ({ tab, section: document.querySelector(tab.hash) }))
    .filter((entry) => entry.section);
  if (!entries.length) return;

  const READING_LINE = 200;
  let ticking = false;

  /** At the bottom of the page the last sections share the screen: trust the tab just opened. */
  function entryAtPageEnd() {
    const opened = entries.find((entry) => entry.tab.hash === window.location.hash);
    const isVisible = opened && opened.section.getBoundingClientRect().bottom > 0;
    return isVisible ? opened : entries[entries.length - 1];
  }

  /** The current section is the last one whose top passed the reading line. */
  function currentEntry() {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd && window.scrollY > 0) return entryAtPageEnd();
    const passed = entries.filter((entry) => entry.section.getBoundingClientRect().top <= READING_LINE);
    return passed[passed.length - 1] || entries[0];
  }

  function paint() {
    ticking = false;
    const current = currentEntry();
    entries.forEach((entry) => {
      const isCurrent = entry === current;
      entry.tab.classList.toggle("is-active", isCurrent);
      if (isCurrent) entry.tab.setAttribute("aria-current", "true");
      else entry.tab.removeAttribute("aria-current");
    });
  }

  function requestPaint() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(paint);
  }

  window.addEventListener("scroll", requestPaint, { passive: true });
  window.addEventListener("resize", requestPaint);
  window.addEventListener("hashchange", requestPaint);
  paint();
})();
