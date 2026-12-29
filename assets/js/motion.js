/**
 * Shared motion: cubes for the steps of a diagram, and drawings that start when they are seen.
 * The style sheets hold the movement; without motion (reduced motion) every drawing is complete.
 *
 * In the page: data-cube="core|layers|dots" puts a cube in front of a step,
 * data-reveal gives an element .is-seen once it enters the window.
 */
(function () {
  "use strict";

  const COUNT_MS = 1100;

  /** What a step holds before it is done. */
  const CUBE_INSIDES = {
    core: '<circle cx="32" cy="36" r="15"/>',
    layers: '<path d="M32 17 50 27 32 37 14 27ZM14 35 32 45 50 35M14 43 32 53 50 43"/>',
    dots: [[32, 20], [20, 27], [44, 27], [32, 34], [20, 41], [44, 41], [32, 48], [20, 55], [44, 55]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`)
      .join("")
  };
  const CUBE_EDGES = "M32 2 62 19V53L32 70 2 53V19ZM2 19 32 36 62 19M32 36V70";

  function cubeSvg(inside) {
    return `<svg class="step-cube" viewBox="0 0 64 72" aria-hidden="true">
      <path class="step-cube__body" d="M32 2 62 19V53L32 70 2 53V19Z"/>
      <g class="step-cube__inside step-cube__inside--${inside}">${CUBE_INSIDES[inside]}</g>
      <g class="step-cube__faces"><path d="M32 2 62 19 32 36 2 19Z"/><path d="M2 19 32 36V70L2 53Z"/><path d="M62 19V53L32 70V36Z"/></g>
      <path class="step-cube__edge" d="${CUBE_EDGES}"/>
      <path class="step-cube__edge step-cube__edge--lit" d="${CUBE_EDGES}"/>
    </svg>`;
  }

  /** Calls onSeen(element) once per element, when it is well inside the window. */
  function whenSeen(elements, onSeen) {
    const observer = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
        observer.unobserve(entry.target);
        onSeen(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    elements.forEach((element) => observer.observe(element));
  }

  /** Marks the elements with .will-reveal now, then .is-seen when they enter the window. */
  function revealOnce(elements) {
    elements.forEach((element) => element.classList.add("will-reveal"));
    whenSeen(elements, (element) => element.classList.add("is-seen"));
  }

  /** Counts up to a value and ends on exactly that value. */
  function countUp(element, value, format) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.textContent = format(value);
      return;
    }
    const startedAt = performance.now();
    const paint = (now) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / COUNT_MS);
      element.textContent = format(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) requestAnimationFrame(paint);
    };
    requestAnimationFrame(paint);
  }

  document.querySelectorAll("[data-cube]").forEach((step) => {
    step.insertAdjacentHTML("afterbegin", cubeSvg(step.dataset.cube));
  });
  revealOnce(Array.from(document.querySelectorAll("[data-reveal]")));

  window.SamaMotion = { whenSeen, revealOnce, countUp };
})();
