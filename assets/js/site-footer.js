/**
 * Footer shared by every page except the AI clone.
 * Load before main.js, which translates it and fills in the year.
 */
(function () {
  "use strict";

  const app = document.querySelector(".gh-app");
  const isEmbedded = document.documentElement.classList.contains("is-embedded");
  if (!app || isEmbedded) return;

  const root = new URL("../../", document.currentScript.src).href;

  const PAGES = [
    ["index.html", "gh_tab_overview"],
    ["projects.html", "nav_projects"],
    ["resume.html", "nav_resume"],
    ["services.html", "nav_services"],
    ["contact.html", "nav_contact"],
    ["ai.html", "nav_clone"]
  ];

  const NETWORKS = [
    ["https://github.com/Sama-ndari", "github", "footer_aria_github"],
    ["https://www.linkedin.com/in/sama-ndari/", "linkedin", "footer_aria_linkedin"],
    ["https://huggingface.co/samandari", "robot", "footer_aria_huggingface"],
    ["https://x.com/sama_ndari", "twitter-x", "footer_aria_twitter"],
    ["https://www.reddit.com/user/Samandari_/", "reddit", "footer_aria_reddit"],
    ["https://wa.me/+25777568903", "whatsapp", "footer_aria_whatsapp"]
  ];

  const pageLinks = PAGES.map(([file, key]) => `<a href="${root}${file}" data-i18n="${key}"></a>`).join("");
  const networkLinks = NETWORKS.map(
    ([url, icon, key]) =>
      `<a href="${url}" target="_blank" rel="noopener noreferrer" data-i18n-aria-label="${key}" data-i18n-title="${key}">` +
      `<i class="bi bi-${icon}" aria-hidden="true"></i></a>`
  ).join("");

  const footer = document.createElement("footer");
  footer.id = "footer";
  footer.innerHTML = `
    <div class="site-footer__beat" aria-hidden="true">
      <div class="container-lg">
        <svg viewBox="0 0 152 56" width="152" height="56"><path d="M0 40H26l12-6 9 6h8l5 5 7-40 7 46 6-11h14l12-8 12 8h34"/></svg>
      </div>
    </div>
    <div class="container-lg site-footer__body">
      <img src="${root}assets/img/icon.png" alt="" width="32" height="32" loading="lazy" decoding="async">
      <nav class="site-footer__pages" data-i18n-aria-label="footer_pages_aria">${pageLinks}</nav>
      <div class="site-footer__networks">${networkLinks}</div>
      <div class="site-footer__about">
        <span>&copy; <span id="current_year"></span> <span data-i18n="footer_name"></span></span>
        <span data-i18n="footer_quote"></span>
        <span data-i18n="footer_designed"></span>
      </div>
    </div>`;
  app.after(footer);
})();
