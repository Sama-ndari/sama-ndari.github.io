/**
 * Contact form: prepares the subject and message for the chosen service.
 * The service can come from the URL: contact.html?service=ai|core|mobile
 */
(function () {
  "use strict";

  const form = document.getElementById("contactForm");
  if (!form || typeof t !== "function") return;

  const subject = form.querySelector("#subject");
  const message = form.querySelector("#message");
  const choices = Array.from(form.querySelectorAll('input[name="service"]'));

  function selectedChoice() {
    return choices.find((choice) => choice.checked) || null;
  }

  /** Write a prepared value, unless the visitor already typed something else. */
  function prefill(field, value) {
    const untouched = field.value === "" || field.value === (field.dataset.template || "");
    if (untouched) field.value = value;
    field.dataset.template = value;
    field.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /** Fill subject and message for the selected service, in the current language. */
  function applyChoice() {
    const choice = selectedChoice();
    if (!choice) return;
    const label = choice.dataset.subject;
    prefill(subject, label ? t(label) : "");
    prefill(message, label ? t("contact_message_template") : "");
  }

  function selectFromUrl() {
    const wanted = new URLSearchParams(window.location.search).get("service");
    const choice = choices.find((item) => item.value === wanted);
    if (choice) choice.checked = true;
  }

  function init() {
    selectFromUrl();
    applyChoice();
    choices.forEach((choice) => choice.addEventListener("change", applyChoice));
    const langToggle = document.getElementById("langToggle");
    if (langToggle) langToggle.addEventListener("click", applyChoice);
  }

  // main.js wires the language toggle on DOM ready; this listener must run after it.
  if (document.readyState === "complete") init();
  else document.addEventListener("DOMContentLoaded", init, { once: true });
})();
