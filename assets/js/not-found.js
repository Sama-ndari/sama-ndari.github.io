/** 404 page: shows the address that was asked for. */
(function () {
  "use strict";

  const address = document.getElementById("notFoundAddress");
  const isThisFile = window.location.pathname.endsWith("/404.html");

  /** Readable path; a badly written one is shown as it came. */
  function askedPath() {
    try {
      return decodeURIComponent(window.location.pathname);
    } catch (_error) {
      return window.location.pathname;
    }
  }

  if (!isThisFile) {
    address.textContent = window.location.host + askedPath();
    address.hidden = false;
  }
  // The <base> of the page would send this link to the home page.
  document.querySelector(".skip-to-content").href = window.location.href.split("#")[0] + "#main";
})();
