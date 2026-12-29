/**
 * Personal AI clone chat: conversations on this device, answers from creative-muse-backend /api/me-chat.
 * Needs clone-store.js, clone-render.js, clone-sidebar.js and clone-commands.js.
 */
(function () {
  "use strict";

  const API_URL =
    window.ME_CHAT_API_URL ??
    "https://creative-muse-backend.vercel.app/api/me-chat";
  const MAX_INPUT_HEIGHT = 180;
  const COPIED_MS = 1500;
  /** Question left by clone-launcher.js. */
  const QUESTION_KEY = "sama-clone-question";

  const store = window.CloneStore;
  const view = window.CloneRender;
  const sidebar = window.CloneSidebar;
  const commands = window.CloneCommands;
  const scrollEl = document.getElementById("clone-scroll");
  const messagesEl = document.getElementById("me-chat-messages");
  const welcomeEl = document.getElementById("me-chat-welcome");
  const titleEl = document.getElementById("clone-title");
  const statusEl = document.getElementById("me-chat-status");
  const formEl = document.getElementById("me-chat-form");
  const inputEl = document.getElementById("me-chat-input");
  const sendBtn = document.getElementById("me-chat-send");
  const clearBtn = document.getElementById("me-chat-clear");

  if (!store || !view || !sidebar || !commands || !formEl) return;

  /** Requests in progress by conversation id. */
  const pending = new Map();
  /** Last error by conversation id, until the next question. */
  const failures = new Map();
  /** Index of the question being edited, or null. */
  let editingIndex = null;

  /* ----- Display ----- */

  function activeId() {
    return store.active()?.id ?? null;
  }

  function paintSendButton() {
    const isAnswering = pending.has(activeId());
    const label = t(isAnswering ? "clone_stop" : "clone_send_aria");
    sendBtn.innerHTML = `<i class="bi ${isAnswering ? "bi-stop-fill" : "bi-arrow-up"}" aria-hidden="true"></i>`;
    sendBtn.setAttribute("aria-label", label);
    sendBtn.title = label;
    sendBtn.disabled = !isAnswering && !inputEl.value.trim();
  }

  function paintSeconds() {
    const request = pending.get(activeId());
    const target = messagesEl.querySelector("[data-seconds]");
    if (request && target) target.textContent = `${Math.round((Date.now() - request.startedAt) / 1000)} s`;
  }

  function threadRows(conversation) {
    if (!conversation) return [];
    const lastIndex = conversation.messages.length - 1;
    const rows = conversation.messages.map((message, index) => view.messageRow(message, index, index === lastIndex));
    if (conversation.isExample) rows.push(view.noteRow(t("clone_example_note")));
    if (pending.has(conversation.id)) rows.push(view.thinkingRow());
    if (failures.has(conversation.id)) rows.push(view.failureRow(failures.get(conversation.id)));
    return rows;
  }

  function render() {
    const conversation = store.active();
    messagesEl.replaceChildren(...threadRows(conversation));
    welcomeEl.hidden = Boolean(conversation);
    titleEl.textContent = conversation ? store.titleOf(conversation) : t("clone_new");
    clearBtn.hidden = !conversation || Boolean(conversation.isExample);
    sidebar.render(activeId());
    paintSendButton();
    paintSeconds();
  }

  /** Shows the end of the thread, or the start of an answer taller than the screen. */
  function scrollToLatest() {
    const last = messagesEl.lastElementChild;
    if (!last) return;
    const isTall = last.offsetHeight > scrollEl.clientHeight;
    scrollEl.scrollTop = isTall ? last.offsetTop - 16 : scrollEl.scrollHeight;
  }

  function autoResize() {
    inputEl.style.height = "auto";
    inputEl.style.height = `${Math.min(inputEl.scrollHeight, MAX_INPUT_HEIGHT)}px`;
  }

  /** On phones the focus would open the keyboard over the conversation. */
  function focusInput() {
    if (window.matchMedia("(hover: hover)").matches) inputEl.focus();
  }

  function setInput(text) {
    inputEl.value = text;
    autoResize();
    paintSendButton();
  }

  function stopEditing() {
    editingIndex = null;
    formEl.classList.remove("is-editing");
    setInput("");
  }

  function openConversation(id) {
    stopEditing();
    commands.close();
    store.setActive(id);
    render();
    scrollEl.scrollTop = 0;
    if (id && !store.active().isExample) scrollToLatest();
    focusInput();
  }

  /* ----- Answers ----- */

  /** Wait time the backend asks for, from its JSON body or the header. */
  function retryAfterSeconds(res, data) {
    if (typeof data?.retryAfter === "number" && data.retryAfter > 0) return Math.round(data.retryAfter);
    const header = Number.parseInt(res.headers.get("Retry-After") ?? "", 10);
    return Number.isFinite(header) && header > 0 ? header : null;
  }

  function rateLimitMessage(res, data) {
    const seconds = retryAfterSeconds(res, data);
    if (seconds === null) return t("ux_rate_limited_chat_generic");
    return t("ux_rate_limited_chat").replace("{seconds}", String(seconds));
  }

  /** Error whose message can be shown to the visitor. */
  function visibleError(message) {
    return Object.assign(new Error(message), { isVisible: true });
  }

  function failureText(error) {
    if (error.name === "AbortError") return t("clone_stopped");
    if (error.isVisible) return error.message;
    const isNetwork = error instanceof TypeError || navigator.onLine === false;
    return t(isNetwork ? "clone_err_network" : "clone_err_http");
  }

  async function fetchReply(messages, signal) {
    const turns = messages.map(({ role, content }) => ({ role, content }));
    const question = turns.pop();
    const res = await fetch(API_URL, {
      method: "POST",
      // No API key here on purpose: anything this file sends is readable in the page
      // source. The backend authorises this chat by Origin and throttles it per caller.
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question.content, history: turns }),
      signal
    });
    const data = await res.json().catch(() => ({}));
    if (signal.aborted) throw new DOMException("Stopped by the visitor", "AbortError");
    if (res.status === 401 || res.status === 403) {
      window.SamaUx?.showPermissionDenied(t("ux_permission_chat"));
      throw visibleError(t("ux_permission_chat"));
    }
    if (res.status === 429) throw visibleError(rateLimitMessage(res, data));
    if (!res.ok || typeof data.reply !== "string") throw new Error(data.error ?? `HTTP ${res.status}`);
    return data.reply;
  }

  /** Asks for the answer to the last question; the visitor may open another conversation meanwhile. */
  async function answer(conversation) {
    const request = { controller: new AbortController(), startedAt: Date.now() };
    pending.set(conversation.id, request);
    failures.delete(conversation.id);
    render();
    scrollToLatest();
    try {
      const reply = await fetchReply(conversation.messages, request.controller.signal);
      const seconds = Math.max(1, Math.round((Date.now() - request.startedAt) / 1000));
      conversation.messages.push({ role: "assistant", content: reply, seconds });
      store.touch(conversation);
      statusEl.textContent = reply;
    } catch (error) {
      failures.set(conversation.id, failureText(error));
      statusEl.textContent = failures.get(conversation.id);
    } finally {
      pending.delete(conversation.id);
      if (activeId() === conversation.id) {
        render();
        scrollToLatest();
      } else {
        sidebar.render(activeId());
      }
    }
  }

  /** Conversation to write in: an example is copied first, so it stays as it is. */
  function writableConversation() {
    const conversation = store.active();
    if (conversation && !conversation.isExample) return conversation;
    const created = store.create(conversation ? conversation.messages : []);
    store.setActive(created.id);
    return created;
  }

  function submitMessage(rawMessage) {
    const message = rawMessage.trim();
    if (!message || pending.has(activeId())) return;
    const conversation = writableConversation();
    if (editingIndex !== null) conversation.messages = conversation.messages.slice(0, editingIndex);
    conversation.messages.push({ role: "user", content: message });
    store.touch(conversation);
    stopEditing();
    answer(conversation);
  }

  /** Asks the question written in the floating field of another page, in a new conversation. */
  function askWaitingQuestion() {
    let question = null;
    try {
      question = sessionStorage.getItem(QUESTION_KEY);
      sessionStorage.removeItem(QUESTION_KEY);
    } catch (_error) {
      return; // Storage blocked: no question could be kept.
    }
    if (!question) return;
    openConversation(null);
    submitMessage(question);
  }

  /** Asks the last question again and replaces its answer. */
  function regenerateLast() {
    if (pending.has(activeId())) return;
    const conversation = writableConversation();
    const lastQuestion = conversation.messages.map((message) => message.role).lastIndexOf("user");
    if (lastQuestion === -1) return;
    conversation.messages = conversation.messages.slice(0, lastQuestion + 1);
    store.touch(conversation);
    answer(conversation);
  }

  function clearConversation() {
    const id = activeId();
    pending.get(id)?.controller.abort();
    store.remove(id);
    openConversation(null);
    failures.delete(id);
  }

  /* ----- Message actions ----- */

  function startEdit(index) {
    if (pending.has(activeId())) return;
    editingIndex = index;
    formEl.classList.add("is-editing");
    setInput(store.active().messages[index].content);
    inputEl.focus();
  }

  async function copyMessage(button, index) {
    try {
      await navigator.clipboard.writeText(store.active().messages[index].content);
    } catch (_error) {
      return; // Clipboard refused by the browser: the text can still be selected.
    }
    const icon = button.querySelector("i");
    icon.className = "bi bi-check2";
    button.title = t("clone_copied");
    statusEl.textContent = t("clone_copied");
    setTimeout(() => {
      icon.className = "bi bi-copy";
      button.title = t("clone_copy");
    }, COPIED_MS);
  }

  function onMessageAction(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const index = Number(button.closest(".clone-msg").dataset.index);
    const actions = {
      copy: () => copyMessage(button, index),
      edit: () => startEdit(index),
      regenerate: regenerateLast,
      retry: regenerateLast
    };
    actions[button.dataset.action]();
  }

  function onInputKey(event) {
    if (event.isComposing || commands.handleKey(event)) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage(inputEl.value);
    } else if (event.key === "Escape" && editingIndex !== null) {
      stopEditing();
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    const request = pending.get(activeId());
    if (request) request.controller.abort();
    else submitMessage(inputEl.value);
  }

  function init() {
    applyI18n(); // The clear button copies its label letter by letter, so translate it first.
    formEl.addEventListener("submit", onSubmit);
    inputEl.addEventListener("keydown", onInputKey);
    inputEl.addEventListener("input", () => {
      autoResize();
      paintSendButton();
    });
    messagesEl.addEventListener("click", onMessageAction);
    commands.init(submitMessage);
    sidebar.init(openConversation);
    const clearAnimation = window.initMeChatClear(clearBtn, clearConversation);
    setInterval(paintSeconds, 1000);

    // Called by the language button in main.js: rebuilt rows follow the new language.
    window.refreshMeChatLocale = function () {
      commands.render();
      clearAnimation.syncLetters();
      render();
    };
    openConversation(activeId());
    askWaitingQuestion();
  }

  init();
})();
