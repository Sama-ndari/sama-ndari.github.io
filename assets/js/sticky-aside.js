/**
 * Side columns stay on screen while the main column scrolls.
 * A column taller than the window scrolls until its last line, then stays there.
 */
(function () {
  "use strict";

  const asides = Array.from(document.querySelectorAll("[data-sticky-aside]"));
  if (!asides.length) return;

  const BOTTOM_GAP = 24;

  /** The style sheet keeps the column under the header: this only says how far it may slide up. */
  function placeAside(aside) {
    const offset = window.innerHeight - aside.offsetHeight - BOTTOM_GAP;
    aside.style.setProperty("--aside-fit", `${offset}px`);
  }

  function placeAll() {
    asides.forEach(placeAside);
  }

  const observer = new ResizeObserver(placeAll);
  asides.forEach((aside) => observer.observe(aside));
  window.addEventListener("resize", placeAll);
  placeAll();
})();
