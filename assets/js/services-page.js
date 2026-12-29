/**
 * Services page: one service open at a time.
 * Side by side on large screens, one under the other on phones.
 */
(function () {
  "use strict";

  const picker = document.getElementById("servicePicker");
  if (!picker) return;

  const choices = Array.from(picker.querySelectorAll("[aria-controls]"));

  /** The clicked choice stays under the finger when a taller service above it closes. */
  function show(chosen) {
    const topBefore = chosen.getBoundingClientRect().top;
    choices.forEach((choice) => {
      const isChosen = choice === chosen;
      choice.setAttribute("aria-expanded", String(isChosen));
      document.getElementById(choice.getAttribute("aria-controls")).hidden = !isChosen;
    });
    const shift = chosen.getBoundingClientRect().top - topBefore;
    if (shift) window.scrollBy({ top: shift, behavior: "instant" });
  }

  choices.forEach((choice) => choice.addEventListener("click", () => show(choice)));
})();
