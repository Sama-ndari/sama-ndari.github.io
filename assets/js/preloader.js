/**
 * Splash screen (#preloader): shown on the first load of a tab, then skipped on later
 * navigations in that tab unless the visitor reloads. Removed on window load, or after
 * MAX_SPLASH_MS if load never fires.
 */
(function () {
  "use strict";

  const BOOTED_KEY = "sama_booted";
  const MAX_SPLASH_MS = 4000;

  function markBooted() {
    try {
      sessionStorage.setItem(BOOTED_KEY, "1");
    } catch (_error) {
      /* Storage blocked (private mode or quota): the splash shows on every page. */
    }
  }

  /** True when this tab already showed the splash and this is not a reload. */
  function shouldSkipSplash() {
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav && nav.type === "reload") return false;
      return sessionStorage.getItem(BOOTED_KEY) === "1";
    } catch (_error) {
      return false;
    }
  }

  const preloader = document.getElementById("preloader");
  window.addEventListener("load", markBooted, { once: true });
  if (!preloader) return;

  const removeSplash = () => preloader.remove();
  if (shouldSkipSplash()) {
    removeSplash();
    return;
  }
  if (document.readyState === "complete") removeSplash();
  else window.addEventListener("load", removeSplash, { once: true });
  setTimeout(removeSplash, MAX_SPLASH_MS);
})();
