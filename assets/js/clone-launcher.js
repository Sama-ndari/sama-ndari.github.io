/**
 * Floating question field of every page except the AI clone.
 * It opens a small panel with three questions about the page; the chosen or typed question
 * is kept in sessionStorage and asked by ai-chat.js as soon as ai.html opens.
 */
(function () {
  "use strict";

  const QUESTION_KEY = "sama-clone-question";
  const MAX_LENGTH = 500;
  const QUESTIONS_PER_PAGE = 3;
  const PAGES = ["projects", "resume", "services", "contact"];

  const isEmbedded = document.documentElement.classList.contains("is-embedded");
  if (isEmbedded || document.body.classList.contains("page-ai-clone")) return;

  const root = new URL("../../", document.currentScript.src).href;
  const cloneUrl = `${root}ai.html`;

  /** Page whose questions are shown. */
  function pageKind() {
    const path = window.location.pathname;
    if (path.includes("/portfolio/thinking/")) return "essay";
    if (path.includes("/portfolio/")) return "project";
    return PAGES.find((page) => new RegExp(`/${page}(\\.html)?$`).test(path)) ?? "home";
  }

  /** Name of the project or title of the essay, without the owner of the repository. */
  function pageName() {
    const heading = document.querySelector("h1")?.cloneNode(true);
    heading?.querySelector(".pj-head__owner")?.remove();
    return heading?.textContent.trim() ?? "";
  }

  function buildLauncher() {
    const host = document.createElement("div");
    host.className = "clone-launcher";
    host.innerHTML = `
      <button type="button" class="clone-launcher__open" aria-expanded="false" aria-controls="clone-launcher-panel" data-i18n-aria-label="clone_launcher_aria" data-i18n-title="clone_launcher_label">
        <span class="clone-launcher__avatar"><img src="${root}assets/img/icon.png" alt="" width="36" height="36" decoding="async"></span>
        <span class="clone-launcher__label" data-i18n="clone_ask_label"></span>
        <span class="clone-launcher__go" aria-hidden="true"><i class="bi bi-arrow-up"></i></span>
      </button>
      <section class="clone-launcher__panel" id="clone-launcher-panel" role="dialog" tabindex="-1" aria-labelledby="clone-launcher-title" hidden>
        <header>
          <span class="clone-launcher__avatar"><img src="${root}assets/img/icon.png" alt="" width="42" height="42" decoding="async"></span>
          <div>
            <h2 id="clone-launcher-title" data-i18n="clone_ask_title"></h2>
            <a href="${cloneUrl}" data-i18n="clone_ask_full"></a>
          </div>
          <button type="button" class="clone-launcher__close" data-i18n-aria-label="clone_ask_close" data-i18n-title="clone_ask_close"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        </header>
        <ul></ul>
        <form>
          <input type="text" name="question" maxlength="${MAX_LENGTH}" autocomplete="off" enterkeyhint="send" data-i18n-placeholder="clone_ask_placeholder" data-i18n-aria-label="clone_ask_placeholder">
          <button type="submit" class="clone-launcher__go" data-i18n-aria-label="clone_ask_send" data-i18n-title="clone_ask_send"><i class="bi bi-arrow-up" aria-hidden="true"></i></button>
        </form>
      </section>`;
    return host;
  }

  const launcher = buildLauncher();
  const openButton = launcher.querySelector(".clone-launcher__open");
  const panel = launcher.querySelector(".clone-launcher__panel");
  const questionList = panel.querySelector("ul");
  const form = panel.querySelector("form");

  function ask(text) {
    const question = text.trim();
    if (!question) {
      form.elements.question.focus();
      return;
    }
    try {
      sessionStorage.setItem(QUESTION_KEY, question);
    } catch (_error) {
      /* Storage blocked: the clone opens and the visitor writes the question there. */
    }
    window.location.href = cloneUrl;
  }

  /** Painted at each opening, so the questions follow the language of the page. */
  function paintQuestions() {
    const kind = pageKind();
    const items = Array.from({ length: QUESTIONS_PER_PAGE }, (_item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = t(`clone_ask_${kind}_${index + 1}`).replace("{name}", pageName());
      const item = document.createElement("li");
      item.append(button);
      return item;
    });
    questionList.replaceChildren(...items);
  }

  function open() {
    paintQuestions();
    panel.hidden = false;
    openButton.setAttribute("aria-expanded", "true");
    // On phones the focus on the field would open the keyboard over the questions.
    const hasMouse = window.matchMedia("(hover: hover)").matches;
    (hasMouse ? form.elements.question : panel).focus({ preventScroll: true });
  }

  function close() {
    if (panel.hidden) return;
    const hadFocus = panel.contains(document.activeElement);
    panel.hidden = true;
    openButton.setAttribute("aria-expanded", "false");
    if (hadFocus) openButton.focus({ preventScroll: true });
  }

  openButton.addEventListener("click", open);
  panel.querySelector(".clone-launcher__close").addEventListener("click", close);
  questionList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) ask(button.textContent);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ask(form.elements.question.value);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
  document.addEventListener("click", (event) => {
    if (!launcher.contains(event.target)) close();
  });
  document.body.append(launcher); // Translated by main.js once the page is ready.
})();
