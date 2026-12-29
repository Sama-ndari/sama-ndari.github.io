/**
 * Side panel of the AI clone page: list of conversations, folding, drawer on phones.
 * Exposes window.CloneSidebar.
 */
(function (global) {
  "use strict";

  const CLOSED_KEY = "portfolio-me-chat-side-closed";
  const app = document.getElementById("clone-app");
  const side = document.getElementById("clone-side");
  if (!app || !side) return;

  const phone = global.matchMedia("(max-width: 860px)");
  const openBtn = document.getElementById("clone-side-open");
  const closeBtn = document.getElementById("clone-side-close");

  function remember(isClosed) {
    try {
      localStorage.setItem(CLOSED_KEY, isClosed ? "1" : "0");
    } catch (_error) {
      /* Storage blocked: the panel opens again on the next visit. */
    }
  }

  function wasClosed() {
    try {
      return localStorage.getItem(CLOSED_KEY) === "1";
    } catch (_error) {
      return false;
    }
  }

  function isOpen() {
    return phone.matches ? app.classList.contains("is-drawer-open") : !app.classList.contains("is-side-closed");
  }

  function setOpen(shouldOpen) {
    if (phone.matches) {
      app.classList.toggle("is-drawer-open", shouldOpen);
    } else {
      app.classList.toggle("is-side-closed", !shouldOpen);
      remember(!shouldOpen);
    }
    openBtn.setAttribute("aria-expanded", String(shouldOpen));
  }

  function toggle(shouldOpen) {
    setOpen(shouldOpen);
    (shouldOpen ? closeBtn : openBtn).focus();
  }

  function closeDrawer() {
    if (phone.matches && isOpen()) setOpen(false);
  }

  function fill(listId, conversations, activeId) {
    const list = document.getElementById(listId);
    list.parentElement.hidden = conversations.length === 0;
    list.replaceChildren(
      ...conversations.map((conversation) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "clone-side__item";
        button.dataset.conversation = conversation.id;
        button.textContent = global.CloneStore.titleOf(conversation);
        button.title = button.textContent;
        if (conversation.id === activeId) button.setAttribute("aria-current", "true");
        const item = document.createElement("li");
        item.appendChild(button);
        return item;
      })
    );
  }

  /** Paint the lists; activeId is null for a new conversation. */
  function render(activeId) {
    fill("clone-list-mine", global.CloneStore.list(), activeId);
    fill("clone-list-examples", global.CloneStore.examples(), activeId);
    document.getElementById("clone-new").classList.toggle("is-active", activeId === null);
  }

  /** onOpen receives a conversation id, or null for a new conversation. */
  function init(onOpen) {
    app.classList.toggle("is-side-closed", wasClosed());
    openBtn.setAttribute("aria-expanded", String(isOpen()));
    openBtn.addEventListener("click", () => toggle(true));
    closeBtn.addEventListener("click", () => toggle(false));
    document.getElementById("clone-backdrop").addEventListener("click", () => toggle(false));
    document.getElementById("clone-search").addEventListener("click", () => {
      closeDrawer();
      if (typeof global.openCommandPalette === "function") global.openCommandPalette();
    });
    side.addEventListener("click", (event) => {
      const button = event.target.closest("[data-conversation], #clone-new");
      if (!button) return;
      closeDrawer();
      onOpen(button.dataset.conversation || null);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && phone.matches && isOpen()) toggle(false);
    });
  }

  global.CloneSidebar = { init, render };
})(window);
