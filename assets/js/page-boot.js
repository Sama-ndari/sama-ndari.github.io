/**
 * First thing every page runs, before anything is painted: the colour theme, then what the page
 * looks like while a slow line is still bringing its texts, icons and pictures (32-skeleton.css).
 *
 * html.is-copy-loading   the texts are not there yet, applyI18n() in i18n.js removes it
 * html.is-icons-loading  the icon font is not there yet
 * img.is-image-loading   this picture is not there yet
 */
(function () {
  "use strict";

  const THEME_KEY = "sama-theme";
  const ICON_FONT = "bootstrap-icons";
  const root = document.documentElement;

  /* ----- Theme, set before paint to avoid a flash ----- */

  function storedTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (_error) {
      return null; // Storage blocked: follow the system.
    }
  }

  /** "light" or "dark": the visitor's choice, else the system's. */
  function getTheme() {
    const stored = storedTheme();
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  /** Remembers the theme and paints the page with it. */
  function setTheme(theme) {
    const value = theme === "light" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch (_error) {
      /* Storage blocked: the choice lasts as long as the page. */
    }
    root.setAttribute("data-theme", value);
  }

  window.getTheme = getTheme;
  window.setTheme = setTheme;
  root.setAttribute("data-theme", getTheme());

  /* ----- Skeletons ----- */

  root.classList.add("is-copy-loading", "is-icons-loading");

  function showIcons() {
    root.classList.remove("is-icons-loading");
  }

  /** The skeleton hides the icons, so the browser would not ask for their font by itself. */
  function loadIconFont() {
    document.fonts.load("1em " + ICON_FONT).then((faces) => {
      if (faces.length) showIcons();
    }, showIcons);
  }

  function markImagesLoading(records) {
    records.forEach((record) => record.addedNodes.forEach((node) => {
      if (node.tagName === "IMG" && !node.complete) node.classList.add("is-image-loading");
    }));
  }

  /** Load and error events do not bubble, but they can be caught on their way down. */
  function onResource(event) {
    const target = event.target;
    if (target.tagName === "IMG") target.classList.remove("is-image-loading");
    else if (target.tagName === "LINK" && target.href.includes(ICON_FONT)) {
      if (event.type === "error") showIcons();
      else loadIconFont();
    }
  }

  const imageObserver = new MutationObserver(markImagesLoading);
  imageObserver.observe(root, { childList: true, subtree: true });
  document.addEventListener("load", onResource, true);
  document.addEventListener("error", onResource, true);
  document.addEventListener("DOMContentLoaded", () => {
    imageObserver.disconnect();
    loadIconFont();
  });
  // Texts that never came: show what the page holds rather than a skeleton for ever.
  window.addEventListener("load", () => root.classList.remove("is-copy-loading"));
})();
