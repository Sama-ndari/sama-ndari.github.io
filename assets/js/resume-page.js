/**
 * Resume page: show only one type of step (experience, education, training, extensions),
 * and draw the branches step by step while the page scrolls.
 */
(function () {
  "use strict";

  const list = document.getElementById("resumeSteps");
  const tabs = Array.from(document.querySelectorAll("[data-step-filter]"));
  if (!list || !tabs.length) return;

  const steps = Array.from(list.querySelectorAll("[data-step-type]"));

  /** The branch lines only make sense when every step is there. */
  function showSteps(type) {
    const showsAll = type === "all";
    list.classList.toggle("is-filtered", !showsAll);
    steps.forEach((step) => {
      step.hidden = !showsAll && step.dataset.stepType !== type;
    });
    tabs.forEach((tab) => {
      const isCurrent = tab.dataset.stepFilter === type;
      tab.classList.toggle("is-active", isCurrent);
      tab.setAttribute("aria-pressed", String(isCurrent));
    });
  }

  window.SamaMotion.revealOnce(steps);
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showSteps(tab.dataset.stepFilter));
  });
})();
