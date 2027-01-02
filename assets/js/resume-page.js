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

  const title = document.getElementById("resumeStepsTitle");
  const curveModel = list.querySelector(".path-curve");

  /** The branch a step sits on, read from its dot: 1 is care, 2 software, 3 ai. */
  function branchOf(step) {
    const { classList } = step.querySelector(".path-dot");
    return {
      lane: [1, 2, 3].find((lane) => classList.contains(`path-line--${lane}`)),
      color: Array.from(classList).find((name) => name.startsWith("is-")),
    };
  }

  function addLine(step, { lane, color }, endings) {
    const line = document.createElement("i");
    line.className = ["path-line", "is-redrawn", `path-line--${lane}`, color, ...endings].join(" ");
    step.querySelector(".path-rail").prepend(line);
  }

  /** The branch leaves the one on its left, which goes on in the next step. */
  function addCurve(step, { lane, color }) {
    const curve = curveModel.cloneNode(true);
    curve.setAttribute("class", `path-curve is-redrawn path-curve--${lane - 1} ${color}`);
    step.querySelector(".path-rail").prepend(curve);
  }

  /**
   * The lines written in the page link all the steps. With some steps hidden they
   * would be cut, so the branches are drawn again between the visible ones.
   */
  function redrawBranches(visibleSteps) {
    list.querySelectorAll(".is-redrawn").forEach((piece) => piece.remove());

    const branches = visibleSteps.map(branchOf);
    branches.forEach((branch, index) => {
      const above = branches[index - 1];
      const below = branches[index + 1];
      const endings = [];
      if (!above) endings.push("path-line--start");
      if (!below) endings.push("path-line--end");
      if (below && below.lane !== branch.lane) {
        endings.push("path-line--leave");
        addCurve(visibleSteps[index], branch);
      }
      addLine(visibleSteps[index], branch, endings);
    });
  }

  /** "4 steps on 3 branches", for the steps on screen. */
  function paintTitle() {
    const visibleSteps = steps.filter((step) => !step.hidden);
    if (visibleSteps.length === steps.length) {
      title.textContent = t("resume_steps");
      return;
    }
    const branchCount = new Set(visibleSteps.map((step) => branchOf(step).lane)).size;
    title.textContent = t(branchCount === 1 ? "resume_steps_one_branch" : "resume_steps_some")
      .replace("{steps}", String(visibleSteps.length))
      .replace("{branches}", String(branchCount));
  }

  function showSteps(type) {
    const showsAll = type === "all";
    list.classList.toggle("is-filtered", !showsAll);
    steps.forEach((step) => {
      step.hidden = !showsAll && step.dataset.stepType !== type;
    });
    redrawBranches(showsAll ? [] : steps.filter((step) => !step.hidden));
    paintTitle();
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

  // Called by the language button in main.js.
  window.refreshResumePage = paintTitle;
})();
