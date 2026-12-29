/**
 * Ready-made questions of the AI clone: the welcome list and the "/" menu of the composer.
 * Exposes window.CloneCommands.
 */
(function (global) {
  "use strict";

  const COMMANDS = ["path", "projects", "skills", "contact"];
  const inputEl = document.getElementById("me-chat-input");
  const menuEl = document.getElementById("clone-menu");
  const welcomeListEl = document.getElementById("me-chat-suggestions");
  const toggleBtn = document.getElementById("clone-commands-btn");
  if (!inputEl || !menuEl || !welcomeListEl || !toggleBtn) return;

  let activeIndex = 0;
  let sendPrompt = null;

  function buildButton(command) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "clone-command";
    button.dataset.command = command;
    const name = document.createElement("b");
    name.textContent = t(`clone_cmd_${command}`);
    const prompt = document.createElement("span");
    prompt.textContent = t(`clone_prompt_${command}`);
    button.append(name, prompt);
    return button;
  }

  function isOpen() {
    return !menuEl.hidden;
  }

  function options() {
    return [...menuEl.children];
  }

  function paintActive() {
    options().forEach((option, index) => option.setAttribute("aria-selected", String(index === activeIndex)));
    const current = options()[activeIndex];
    if (current) inputEl.setAttribute("aria-activedescendant", current.id);
  }

  function close() {
    menuEl.hidden = true;
    toggleBtn.setAttribute("aria-expanded", "false");
    inputEl.removeAttribute("aria-activedescendant");
  }

  /** Opens the menu when the text starts with "/" and matches a command. */
  function sync() {
    const text = inputEl.value.trim().toLowerCase();
    const found = text.startsWith("/")
      ? COMMANDS.filter((command) => t(`clone_cmd_${command}`).startsWith(text))
      : [];
    if (!found.length) {
      close();
      return;
    }
    menuEl.replaceChildren(
      ...found.map((command) => {
        const option = buildButton(command);
        option.id = `clone-option-${command}`;
        option.tabIndex = -1;
        option.setAttribute("role", "option");
        return option;
      })
    );
    activeIndex = 0;
    menuEl.hidden = false;
    toggleBtn.setAttribute("aria-expanded", "true");
    paintActive();
  }

  function run(button) {
    close();
    sendPrompt(t(`clone_prompt_${button.dataset.command}`));
  }

  /** Keyboard of the open menu. Returns true when the key has been used. */
  function handleKey(event) {
    if (!isOpen()) return false;
    const count = options().length;
    if (event.key === "ArrowDown") activeIndex = (activeIndex + 1) % count;
    else if (event.key === "ArrowUp") activeIndex = (activeIndex - 1 + count) % count;
    else if (event.key === "Escape") close();
    else if (event.key === "Enter" || event.key === "Tab") run(options()[activeIndex]);
    else return false;
    if (isOpen()) paintActive();
    event.preventDefault();
    return true;
  }

  function toggleMenu() {
    const shouldOpen = !isOpen();
    if (shouldOpen) inputEl.value = "/";
    else if (inputEl.value.trim().startsWith("/")) inputEl.value = "";
    sync();
    inputEl.focus();
  }

  /** Paint the welcome list again, after a language change for example. */
  function render() {
    welcomeListEl.replaceChildren(...COMMANDS.map(buildButton));
    sync();
  }

  function init(onPrompt) {
    sendPrompt = onPrompt;
    [menuEl, welcomeListEl].forEach((host) =>
      host.addEventListener("click", (event) => {
        const button = event.target.closest("[data-command]");
        if (button) run(button);
      })
    );
    toggleBtn.addEventListener("click", toggleMenu);
    inputEl.addEventListener("input", sync);
    document.addEventListener("click", (event) => {
      if (isOpen() && !event.target.closest("#me-chat-form, #clone-menu")) close();
    });
    render();
  }

  global.CloneCommands = { close, handleKey, init, render };
})(window);
