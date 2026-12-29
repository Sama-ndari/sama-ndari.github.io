/**
 * Essay pages: the browser tab shows the title in the language being read.
 * Both versions of the text are in the page; the style sheet shows the one of <html lang>.
 */
(function () {
  "use strict";

  const main = document.querySelector("[data-essay-title]");
  if (!main) return;

  function paintTitle() {
    document.title = `Samandari | ${t(main.dataset.essayTitle)}`;
  }

  document.getElementById("langToggle")?.addEventListener("click", paintTitle);
  paintTitle();
})();
