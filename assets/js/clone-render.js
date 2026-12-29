/**
 * Message rows of the AI clone chat. Exposes window.CloneRender.
 */
(function (global) {
  "use strict";

  function escapeHtml(text) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return text.replace(/[&<>"']/g, (char) => entities[char]);
  }

  function link(url, label) {
    const isPage = /^[a-z-]+\.html$/.test(url);
    return `<a href="${url}"${isPage ? "" : ' target="_blank" rel="noopener noreferrer"'}>${label}</a>`;
  }

  /** Code, links and bold of one line. The text must already be escaped. */
  function renderInline(text) {
    const pattern = /`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+|[a-z-]+\.html)\)|(https?:\/\/[^\s<]*[^\s<.,;:!?)*])/g;
    return text
      .replace(pattern, (_match, code, label, url, bareUrl) => {
        if (code) return `<code>${code}</code>`;
        return url ? link(url, label) : link(bareUrl, bareUrl);
      })
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  const LIST_KINDS = [
    { tag: "ul", pattern: /^\s*[-*•]\s+/ },
    { tag: "ol", pattern: /^\s*\d+[.)]\s+/ }
  ];

  /** Groups the lines of a block into paragraphs, titles and lists. */
  function renderBlock(block) {
    const parts = [];
    block.split("\n").forEach((line) => {
      const kind = LIST_KINDS.find((item) => item.pattern.test(line));
      const isTitle = /^#{1,6}\s+/.test(line);
      const tag = kind ? kind.tag : isTitle ? "h3" : "p";
      const text = renderInline(line.replace(kind ? kind.pattern : /^#{1,6}\s+/, ""));
      const last = parts[parts.length - 1];
      if (last && last.tag === tag && !isTitle) last.lines.push(text);
      else parts.push({ tag, lines: [text] });
    });
    return parts
      .map(({ tag, lines }) => {
        const inner = tag === "ul" || tag === "ol" ? `<li>${lines.join("</li><li>")}</li>` : lines.join("<br>");
        return `<${tag}>${inner}</${tag}>`;
      })
      .join("");
  }

  /** Safe HTML for an answer written in light Markdown. */
  function renderRichText(text) {
    return escapeHtml(text.trim())
      .split(/```[^\n]*\n?/)
      .map((part, index) => {
        if (index % 2 === 1) return `<pre><code>${part.trimEnd()}</code></pre>`;
        return part.split(/\n{2,}/).filter((block) => block.trim()).map((block) => renderBlock(block.trim())).join("");
      })
      .join("");
  }

  function actionButton(action, icon, labelKey) {
    const label = escapeHtml(t(labelKey));
    return (
      `<button type="button" class="clone-msg__action" data-action="${action}" title="${label}" aria-label="${label}">` +
      `<i class="bi ${icon}" aria-hidden="true"></i></button>`
    );
  }

  function row(kind, html) {
    const element = document.createElement("article");
    element.className = `clone-msg is-${kind}`;
    element.innerHTML = html;
    return element;
  }

  function author(key) {
    return `<span class="sr-only">${escapeHtml(t(key))} : </span>`;
  }

  function userRow(message) {
    return row(
      "user",
      `<div class="clone-msg__actions">${actionButton("edit", "bi-pencil", "clone_edit")}</div>` +
        `<div class="clone-msg__bubble">${author("clone_author_visitor")}${escapeHtml(message.content)}</div>`
    );
  }

  function assistantRow(message, isLast) {
    const thought = message.seconds
      ? `<p class="clone-msg__thought">${t("clone_thought").replace("{seconds}", String(message.seconds))}</p>`
      : "";
    return row(
      "assistant",
      `${thought}<div class="clone-msg__body">${author("clone_author_assistant")}${renderRichText(message.content)}</div>` +
        `<div class="clone-msg__actions">${actionButton("copy", "bi-copy", "clone_copy")}` +
        `${isLast ? actionButton("regenerate", "bi-arrow-clockwise", "clone_regenerate") : ""}</div>`
    );
  }

  /** Row of a saved message; its index lets the page find the message back. */
  function messageRow(message, index, isLast) {
    const element = message.role === "user" ? userRow(message) : assistantRow(message, isLast);
    element.dataset.index = String(index);
    return element;
  }

  function thinkingRow() {
    return row(
      "thinking",
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
        `<path d="M10 2v16M3 6l14 8M17 6 3 14"/></svg><span>${escapeHtml(t("clone_thinking"))}</span><span data-seconds></span>`
    );
  }

  function failureRow(text) {
    return row(
      "failure",
      `<span>${escapeHtml(text)}</span><button type="button" data-action="retry">${escapeHtml(t("clone_retry"))}</button>`
    );
  }

  function noteRow(text) {
    return row("note", escapeHtml(text));
  }

  global.CloneRender = { failureRow, messageRow, noteRow, renderRichText, thinkingRow };
})(window);
