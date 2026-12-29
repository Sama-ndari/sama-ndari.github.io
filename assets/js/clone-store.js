/**
 * Conversations of the AI clone, kept in this browser only.
 * Exposes window.CloneStore. Example conversations are read-only copy from i18n-clone.js.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "portfolio-me-chat-conversations-v1";
  /** Single conversation saved by the previous version of the page. */
  const LEGACY_KEY = "portfolio-me-chat-history-v1";
  const MAX_CONVERSATIONS = 30;
  const MAX_MESSAGES = 40;
  const TITLE_LENGTH = 48;
  const EXAMPLES = ["projects", "path", "work"];

  /** @typedef {{ role: 'user' | 'assistant', content: string, seconds?: number }} Message */
  /** @typedef {{ id: string, updatedAt: number, messages: Message[] }} Conversation */

  function isMessage(entry) {
    return Boolean(entry) && (entry.role === "user" || entry.role === "assistant") && typeof entry.content === "string";
  }

  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (_error) {
      return null; // Storage blocked or damaged: start without saved conversations.
    }
  }

  function newId() {
    return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  }

  /** @returns {{ activeId: string | null, conversations: Conversation[] }} */
  function load() {
    const saved = readJson(STORAGE_KEY);
    if (saved && Array.isArray(saved.conversations)) {
      const conversations = saved.conversations
        .filter((item) => item && typeof item.id === "string" && Array.isArray(item.messages))
        .map((item) => ({ ...item, messages: item.messages.filter(isMessage) }))
        .filter((item) => item.messages.length > 0);
      return { activeId: saved.activeId ?? null, conversations };
    }
    const legacy = readJson(LEGACY_KEY);
    const messages = Array.isArray(legacy) ? legacy.filter(isMessage) : [];
    if (!messages.length) return { activeId: null, conversations: [] };
    const conversation = { id: newId(), updatedAt: Date.now(), messages };
    return { activeId: conversation.id, conversations: [conversation] };
  }

  const state = load();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.removeItem(LEGACY_KEY);
    } catch (_error) {
      /* Private mode or full storage: the chat works until the page is closed. */
    }
  }

  function example(name) {
    const messages = [];
    ["1", "2"].forEach((step) => {
      messages.push({ role: "user", content: t(`clone_ex_${name}_q${step}`) });
      messages.push({ role: "assistant", content: t(`clone_ex_${name}_a${step}`) });
    });
    return { id: `example-${name}`, isExample: true, title: t(`clone_ex_${name}_title`), messages };
  }

  /** First question of the conversation, shortened. */
  function titleOf(conversation) {
    if (conversation.title) return conversation.title;
    const first = conversation.messages.find((message) => message.role === "user");
    const text = (first ? first.content : "").replace(/\s+/g, " ").trim();
    return text.length > TITLE_LENGTH ? `${text.slice(0, TITLE_LENGTH).trimEnd()}…` : text;
  }

  /** Saved conversations, latest first. */
  function list() {
    return [...state.conversations].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  function examples() {
    return EXAMPLES.map(example);
  }

  function find(id) {
    return state.conversations.find((item) => item.id === id) || examples().find((item) => item.id === id) || null;
  }

  function create(messages) {
    const conversation = { id: newId(), updatedAt: Date.now(), messages: messages.map((item) => ({ ...item })) };
    state.conversations = [conversation, ...list()].slice(0, MAX_CONVERSATIONS);
    return conversation;
  }

  function touch(conversation) {
    conversation.updatedAt = Date.now();
    conversation.messages = conversation.messages.slice(-MAX_MESSAGES);
    persist();
  }

  function remove(id) {
    state.conversations = state.conversations.filter((item) => item.id !== id);
    if (state.activeId === id) state.activeId = null;
    persist();
  }

  /** Conversation on screen, or null for a new one. */
  function active() {
    return state.activeId ? find(state.activeId) : null;
  }

  function setActive(id) {
    state.activeId = id;
    persist();
  }

  global.CloneStore = { active, create, examples, find, list, remove, setActive, titleOf, touch };
})(window);
