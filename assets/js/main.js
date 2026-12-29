(function () {
  "use strict";

  const select = (el, all = false) => {
    el = el.trim();
    return all ? [...document.querySelectorAll(el)] : document.querySelector(el);
  };

  const on = (type, el, listener, all = false) => {
    const s = select(el, all);
    if (s) {
      if (all) s.forEach(e => e.addEventListener(type, listener));
      else s.addEventListener(type, listener);
    }
  };

  const onscroll = (el, listener) => el.addEventListener("scroll", listener);

  const scrollto = (el) => {
    let elementPos = select(el).offsetTop;
    window.scrollTo({ top: elementPos, behavior: "smooth" });
  };

  /** Draw a progress ring around the back-to-top control. Returns a paint fn. */
  function mountScrollRing(button) {
    const svgNS = "http://www.w3.org/2000/svg";
    const radius = 23;
    const length = 2 * Math.PI * radius;
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "back-to-top__ring");
    svg.setAttribute("viewBox", "0 0 56 56");
    svg.setAttribute("aria-hidden", "true");
    ["track", "progress"].forEach((name) => {
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("class", "back-to-top__" + name);
      circle.setAttribute("cx", "28");
      circle.setAttribute("cy", "28");
      circle.setAttribute("r", String(radius));
      svg.appendChild(circle);
    });
    const progress = svg.querySelector(".back-to-top__progress");
    progress.style.strokeDasharray = length + " " + length;
    button.prepend(svg);
    return function paintScrollRing() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progress.style.strokeDashoffset = String(length * (1 - ratio));
    };
  }

  // Back to top, with a scroll-progress ring around the existing button.
  let backtotop = select(".back-to-top");
  if (backtotop) {
    const paintScrollRing = mountScrollRing(backtotop);
    const toggle = () => {
      backtotop.classList.toggle("active", window.scrollY > 100);
      paintScrollRing();
    };
    window.addEventListener("load", toggle);
    window.addEventListener("resize", paintScrollRing);
    onscroll(document, toggle);
  }

  /** Open or close the full-screen menu (phone and tablet). The page behind it cannot be reached meanwhile. */
  function setMobileMenu(isOpen) {
    const button = select(".mobile-nav-toggle");
    if (!button) return;
    document.body.classList.toggle("mobile-nav-active", isOpen);
    button.classList.toggle("bi-list", !isOpen);
    button.classList.toggle("bi-x-lg", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
    select(".gh-app").inert = isOpen;
  }

  function initMobileMenu() {
    const isOpen = () => document.body.classList.contains("mobile-nav-active");
    on("click", ".mobile-nav-toggle", () => setMobileMenu(!isOpen()));
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !isOpen()) return;
      setMobileMenu(false);
      select(".mobile-nav-toggle").focus();
    });
    window.matchMedia("(min-width: 992px)").addEventListener("change", () => setMobileMenu(false));
  }
  initMobileMenu();

  // Scrollto links
  on("click", ".scrollto", function (e) {
    if (!this.hash || this.hash.length < 2 || !select(this.hash)) return;
      e.preventDefault();
    setMobileMenu(false);
      scrollto(this.hash);
  }, true);

  // Hash on load
  window.addEventListener("load", () => {
    if (window.location.hash && select(window.location.hash)) {
      scrollto(window.location.hash);
    }
  });

  // After the first full load in this tab, skip the preloader on later navigations (MPA).
  window.addEventListener(
    "load",
    () => {
      try {
        sessionStorage.setItem("sama_booted", "1");
      } catch (_e) {
        /* private mode or quota */
      }
    },
    { once: true }
  );

  function shouldSkipPreloader() {
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav && nav.type === "reload") return false;
      return sessionStorage.getItem("sama_booted") === "1";
    } catch (_e) {
      return false;
    }
  }

  // Preloader with safety timeout
  let preloader = select("#preloader");
  if (preloader) {
    const remove = () => {
      if (preloader.parentNode) preloader.remove();
    };
    if (shouldSkipPreloader()) {
      remove();
    } else {
      if (!preloader.querySelector(".loader")) {
        const loader = document.createElement("span");
        loader.className = "loader";
        loader.setAttribute("aria-hidden", "true");
        preloader.appendChild(loader);
      }
      // Hide when the full page load finishes; if that never fires, force-remove after 4s max.
      window.addEventListener("load", remove);
      setTimeout(remove, 4000);
    }
  }

  // Typed.js hero: deferred to DOMContentLoaded via the init block below
  function reinitHeroRoleTyped() {
    if (typeof Typed === "undefined" || typeof t !== "function") return;
    const el = select(".hero-role-typed");
    if (!el) return;
    const prev = el._typed;
    if (prev && typeof prev.destroy === "function") prev.destroy();
    const raw = t("hero_role_typed_items");
    const strings = raw.split("|").map((s) => s.trim()).filter(Boolean);
    if (!strings.length) return;
    el._typed = new Typed(".hero-role-typed", {
      strings,
      loop: true,
      typeSpeed: 75,
      backSpeed: 40,
      backDelay: 2200,
      smartBackspace: true
    });
  }

  // GLightbox
  if (typeof GLightbox !== "undefined") {
    GLightbox({ selector: ".portfolio-lightbox" });
  }

  function initPortfolioDetailSwipers() {
    if (typeof Swiper === "undefined") return;
    document.querySelectorAll(".portfolio-details-slider.swiper").forEach(root => {
      const wrapper = root.querySelector(".swiper-wrapper");
      const pagination = root.querySelector(".swiper-pagination");
      const slides = root.querySelectorAll(".swiper-slide");
      if (!wrapper || !pagination || !slides.length) return;

      const multi = slides.length > 1;
      let navPrev = null;
      let navNext = null;
      let scrollbarEl = null;

      if (multi) {
        scrollbarEl = document.createElement("div");
        scrollbarEl.className = "swiper-scrollbar portfolio-slider-scrollbar";
        scrollbarEl.setAttribute("data-i18n-title", "project_slider_scroll_hint");
        scrollbarEl.title = typeof t === "function" ? t("project_slider_scroll_hint") : "";

        const navRow = document.createElement("div");
        navRow.className = "portfolio-slider-nav";
        navPrev = document.createElement("button");
        navPrev.type = "button";
        navPrev.className = "swiper-button-prev portfolio-slider-btn";
        navPrev.setAttribute("aria-label", typeof t === "function" ? t("project_slider_prev") : "Previous");
        navPrev.innerHTML = '<i class="bi bi-chevron-left" aria-hidden="true"></i>';
        navNext = document.createElement("button");
        navNext.type = "button";
        navNext.className = "swiper-button-next portfolio-slider-btn";
        navNext.setAttribute("aria-label", typeof t === "function" ? t("project_slider_next") : "Next");
        navNext.innerHTML = '<i class="bi bi-chevron-right" aria-hidden="true"></i>';
        navRow.append(navPrev, pagination, navNext);
        root.insertBefore(scrollbarEl, wrapper);
        root.insertBefore(navRow, scrollbarEl);
      }

      const config = {
        speed: 500,
        loop: multi,
        slidesPerView: 1,
        autoHeight: true,
        grabCursor: multi,
        pagination: { el: pagination, clickable: true }
      };
      if (multi && navPrev && navNext && scrollbarEl) {
        config.navigation = { prevEl: navPrev, nextEl: navNext };
        config.scrollbar = { el: scrollbarEl, draggable: true };
      }
      new Swiper(root, config);
    });
  }

  initPortfolioDetailSwipers();

  // AOS: init on DOM ready so scroll animations work before window "load" (images/fonts).
  // Overview felt slow because init waited for full load; other pages benefited less visibly.
  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }
  function initAOS() {
    // Leave the CSS failsafe in charge (content visible, no motion) when AOS is
    // unavailable or the user prefers reduced motion.
    if (typeof AOS === "undefined" || prefersReducedMotion()) return;
    AOS.init({ duration: 400, easing: "ease-out", once: true, mirror: false });
    document.documentElement.classList.add("aos-ready");
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAOS);
  } else {
    initAOS();
  }
  window.addEventListener("load", () => {
    if (typeof AOS !== "undefined" && document.documentElement.classList.contains("aos-ready")) {
      AOS.refresh();
    }
  });

  const FIRST_WORK_YEAR = 2022;

  /** Years of experience live inside translated text: fill them again after each translation. */
  function paintExperienceYears() {
    document.querySelectorAll(".it_experience").forEach(el => {
      el.textContent = String(new Date().getFullYear() - FIRST_WORK_YEAR);
    });
  }

  /** The header shows both languages; the clone page only has room for the current one. */
  function paintLangToggle(btn) {
    const options = btn.querySelectorAll("[data-lang]");
    if (!options.length) btn.textContent = getLang().toUpperCase();
    options.forEach(option => option.classList.toggle("is-active", option.dataset.lang === getLang()));
  }

  // Language toggle
  function initLangToggle() {
    const btn = document.getElementById("langToggle");
    if (!btn) return;
    paintLangToggle(btn);

    btn.addEventListener("click", event => {
      if (event.target.closest("[data-lang].is-active")) return;
      const next = getLang() === "en" ? "fr" : "en";
      setLang(next);
      applyI18nHead();
      paintLangToggle(btn);
      applyI18n();
      updateThemeToggleIcon(document.getElementById("themeToggle"));
      paintExperienceYears();
      applyLiveCatalogBadges();
      if (typeof window.refreshProjectsList === "function") window.refreshProjectsList();
      if (typeof window.refreshHomePage === "function") window.refreshHomePage();
      if (typeof refreshImpactContributionLocale === "function") {
        refreshImpactContributionLocale();
      }
      if (typeof refreshMeChatLocale === "function") {
        refreshMeChatLocale();
      }
      reinitHeroRoleTyped();
      if (typeof reinitGhBlobTyper === "function") reinitGhBlobTyper();
      // Re-init typed with new language
      const typedEl = select(".typed");
      if (typedEl && typeof Typed !== "undefined") {
        const instance = typedEl._typed;
        if (instance) instance.destroy();
        let items = t("hero_typed_items").split(",").map(s => s.trim());
        const newTyped = new Typed(".typed", {
          strings: items,
          loop: true,
          typeSpeed: 80,
          backSpeed: 40,
          backDelay: 2000
        });
        typedEl._typed = newTyped;
      }
    });
  }

  // Color theme toggle — circular reveal (same as Marketplace)
  function updateThemeToggleIcon(btn, theme) {
    if (!btn) return;
    const value = theme || (typeof getTheme === "function" ? getTheme() : "dark");
    btn.querySelector("i").className = value === "dark" ? "bi bi-sun" : "bi bi-moon";
    const label = btn.querySelector(".theme-toggle__label");
    if (label) label.textContent = t(value === "dark" ? "theme_to_light" : "theme_to_dark");
  }

  function applyThemeTransition(next, sourceBtn) {
    const apply = function () {
      if (typeof setTheme === "function") setTheme(next);
      updateThemeToggleIcon(document.getElementById("themeToggle"), next);
      if (typeof AOS !== "undefined") AOS.refresh();
    };

    const reduceMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduceMotion || !sourceBtn) {
      apply();
      return;
    }

    const rect = sourceBtn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(apply);
    transition.ready
      .then(function () {
        document.documentElement.animate(
          {
            clipPath: [
              "circle(0px at " + x + "px " + y + "px)",
              "circle(" + radius + "px at " + x + "px " + y + "px)"
            ]
          },
          {
            duration: 550,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      })
      .catch(function () {});
  }

  function initThemeToggle() {
    const btn = document.getElementById("themeToggle");
    if (!btn || typeof getTheme !== "function" || typeof setTheme !== "function") return;
    updateThemeToggleIcon(btn);
    btn.addEventListener("click", function () {
      const next = getTheme() === "light" ? "dark" : "light";
      applyThemeTransition(next, this);
    });
  }

  function clearContactFieldErrors(form) {
    form.querySelectorAll(".is-invalid").forEach((el) => {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
    form.querySelectorAll(".ux-field-error").forEach((el) => {
      el.textContent = "";
      el.classList.remove("is-visible");
    });
  }

  function setContactFieldError(input, message) {
    if (!input) return;
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    const error = document.getElementById(input.id + "-error");
    if (!error) return;
    error.textContent = message;
    error.classList.add("is-visible");
  }

  function validateContactForm(form) {
    clearContactFieldErrors(form);
    const name = form.querySelector("#name");
    const email = form.querySelector("#email");
    const subject = form.querySelector("#subject");
    const message = form.querySelector("#message");
    let firstInvalid = null;

    if (!name || name.value.trim().length < 2) {
      setContactFieldError(name, t("contact_err_name"));
      firstInvalid = firstInvalid || name;
    }
    const emailValue = email ? email.value.trim() : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setContactFieldError(email, t("contact_err_email"));
      firstInvalid = firstInvalid || email;
    }
    if (!subject || subject.value.trim().length < 3) {
      setContactFieldError(subject, t("contact_err_subject"));
      firstInvalid = firstInvalid || subject;
    }
    // A prepared message sent as is says nothing: ask the visitor to complete it.
    const messageValue = message ? message.value.trim() : "";
    const isUntouchedTemplate = Boolean(messageValue) && messageValue === (message.dataset.template || "").trim();
    if (messageValue.length < 10 || isUntouchedTemplate) {
      setContactFieldError(message, t(isUntouchedTemplate ? "contact_err_template" : "contact_err_message"));
      firstInvalid = firstInvalid || message;
    }

    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  function renderContactSuccess(status) {
    status.className = "is-success";
    status.innerHTML =
      "<div>" +
      t("contact_success_celebrate") +
      "</div><div class=\"ux-success-next\" aria-label=\"" +
      t("contact_success_next") +
      "\">" +
      '<a href="projects.html">' +
      t("contact_success_projects") +
      "</a>" +
      '<a href="ai.html">' +
      t("contact_success_clone") +
      "</a></div>";
  }

  // Contact form
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    const submitBtn = form.querySelector('button[type="submit"]');

    ["name", "email", "subject", "message"].forEach((id) => {
      const field = form.querySelector("#" + id);
      if (!field) return;
      field.addEventListener("input", () => {
        field.classList.remove("is-invalid");
        field.removeAttribute("aria-invalid");
        const error = document.getElementById(id + "-error");
        if (error) {
          error.textContent = "";
          error.classList.remove("is-visible");
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const status = document.getElementById("form-status");
      if (!status) return;
      status.className = "";
      status.textContent = "";

      if (navigator.onLine === false) {
        status.className = "is-error";
        status.textContent = t("contact_err_offline");
        return;
      }

      if (!validateContactForm(form)) return;

      if (window.SamaUx) window.SamaUx.setButtonLoading(submitBtn, true);
      const fd = new FormData(event.target);
      fetch(event.target.action, {
        method: form.method,
        body: fd,
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (response.status === 401 || response.status === 403) {
            if (window.SamaUx) {
              window.SamaUx.showPermissionDenied(t("ux_permission_body"));
            }
            status.className = "is-error";
            status.textContent = t("contact_error");
            return null;
          }
          if (response.ok) {
            renderContactSuccess(status);
            form.reset();
            clearContactFieldErrors(form);
            return null;
          }
          return response
            .json()
            .catch(function () {
              return null;
            })
            .then(function (body) {
              status.className = "is-error";
              if (body && Array.isArray(body.errors)) {
                const parts = body.errors
                  .map(function (e) {
                    return e && e.message != null ? String(e.message) : "";
                  })
                  .filter(Boolean);
                status.textContent = parts.length ? parts.join(" - ") : t("contact_error");
              } else {
                status.textContent = t("contact_error");
              }
            });
        })
        .catch(function () {
          status.className = "is-error";
          status.textContent = t("contact_error");
        })
        .finally(function () {
          if (window.SamaUx) window.SamaUx.setButtonLoading(submitBtn, false);
        });
    });
  }

  /** Number of rows in projects.html: update it when a project is added there. */
  const PROJECT_COUNT = 24;
  window.SAMA_PROJECT_COUNT = PROJECT_COUNT;

  function initNavProjectCountBadge() {
    document.querySelectorAll('#navbar a.gh-tab[href$="projects.html"]').forEach(tab => {
      let badge = tab.querySelector(".gh-tab-count");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "gh-tab-count";
        badge.setAttribute("aria-hidden", "true");
        tab.appendChild(badge);
      }
      badge.textContent = String(PROJECT_COUNT);
    });
  }

  function fetchLiveUserCounts() {
    const gists = [
      { gistId: "0250417d63c891faf03a52909d6010e4", file: "e_sama_admin_sync.json", cls: "esama-user-badge" },
      { gistId: "b806e5a54d4cf1a24b23ce2bfc4c5116", file: "velora_admin_sync.json", cls: "velora-user-badge" }
    ];
    function gistUserCount(src) {
      return fetch("https://api.github.com/gists/" + src.gistId)
        .then(r => (r.ok ? r.json() : null))
        .then(gist => {
          if (!gist || !gist.files || !gist.files[src.file]) return 0;
          const data = JSON.parse(gist.files[src.file].content);
          return Array.isArray(data) ? data.length : 0;
        })
        .catch(() => 0);
    }
    Promise.all(gists.map(gistUserCount)).then(counts => {
      let sum = 0;
      counts.forEach((count, i) => {
        sum += count;
        if (count > 0) {
          document.querySelectorAll("." + gists[i].cls).forEach(el => {
            el.textContent = String(count);
          });
        }
      });
      if (sum > 0) {
        document.querySelectorAll(".sama-apps-user-badge").forEach(el => {
          if (!el.closest(".gh-achievement-count")) {
            el.textContent = String(sum);
          }
        });
      }
    });
  }

  const SAMA_MOBILE_APPS_URL = "https://apps.samandari.dev/assets/js/apps.js";
  const SAMA_WEB_APPS_URL = "https://web.samandari.dev/assets/js/apps.js";
  let cachedSamaAppsCatalogCount = 0;
  let cachedSamaWebSiteCount = 0;

  function applyLiveCatalogBadges() {
    if (cachedSamaAppsCatalogCount > 0) {
      document.querySelectorAll(".sama-apps-catalog-badge").forEach(el => {
        el.textContent = String(cachedSamaAppsCatalogCount);
      });
    }
    if (cachedSamaWebSiteCount > 0) {
      document.querySelectorAll(".sama-web-site-badge").forEach(el => {
        el.textContent = String(cachedSamaWebSiteCount);
      });
    }
  }

  function countSamaAppsFromCatalog(text) {
    if (!text) return 0;
    const metaMatch = text.match(/SAMA_APPS_CATALOG\s*=\s*\{[^}]*appCount:\s*(\d+)/);
    if (metaMatch) return Number(metaMatch[1]) || 0;
    const appsBlock = text.match(/const\s+APPS\s*=\s*\[([\s\S]*?)\];/);
    if (!appsBlock) return 0;
    return (appsBlock[1].match(/^\s+id:\s*"/gm) || []).length;
  }

  function countSamaWebSitesFromCatalog(text) {
    if (!text) return 0;
    const metaMatch = text.match(/SAMA_WEB_CATALOG\s*=\s*\{[^}]*websiteCount:\s*(\d+)/);
    if (metaMatch) return Number(metaMatch[1]) || 0;
    const byType = (text.match(/productType:\s*"website"/g) || []).length;
    if (byType) return byType;
    // Fallback: count entries in the `APPS` array (const or var declaration).
    const appsBlock = text.match(/(?:const|var)\s+APPS\s*=\s*\[([\s\S]*?)\];/);
    if (!appsBlock) return 0;
    return (appsBlock[1].match(/^\s+id:\s*"/gm) || []).length;
  }

  function fetchSamaAppsCatalogCount() {
    fetch(SAMA_MOBILE_APPS_URL)
      .then(r => (r.ok ? r.text() : ""))
      .then(text => {
        const count = countSamaAppsFromCatalog(text);
        if (count > 0) {
          cachedSamaAppsCatalogCount = count;
          applyLiveCatalogBadges();
        }
      })
      .catch(() => {});
  }

  function fetchSamaWebSiteCount() {
    fetch(SAMA_WEB_APPS_URL)
      .then(r => (r.ok ? r.text() : ""))
      .then(text => {
        const count = countSamaWebSitesFromCatalog(text);
        if (count > 0) {
          cachedSamaWebSiteCount = count;
          applyLiveCatalogBadges();
        }
      })
      .catch(() => {});
  }

  // Init on DOMContentLoaded
  document.addEventListener("DOMContentLoaded", function () {
    applyI18n();
    paintExperienceYears();
    initNavProjectCountBadge();
    initLangToggle();
    initThemeToggle();
    initContactForm();
    fetchLiveUserCounts();
    fetchSamaAppsCatalogCount();
    fetchSamaWebSiteCount();

    const impactRoot = document.getElementById("impact-section");
    if (impactRoot) {
      impactRoot.dataset.projectCount = String(PROJECT_COUNT);
    }
    if (typeof initOverviewImpact === "function") {
      initOverviewImpact();
    }

    // Typed.js hero (legacy `.typed` blocks)
    const heroTyped = select(".typed");
    if (heroTyped && typeof Typed !== "undefined") {
      let items = t("hero_typed_items").split(",").map(s => s.trim());
      let heroTypedInstance = new Typed(".typed", {
        strings: items,
        loop: true,
        typeSpeed: 80,
        backSpeed: 40,
        backDelay: 2000
      });
      heroTyped._typed = heroTypedInstance;
    }

    reinitHeroRoleTyped();
    if (typeof reinitGhBlobTyper === "function") reinitGhBlobTyper();

    // Languages typed in About section
    const langTyped = select(".lang-typed");
    if (langTyped && typeof Typed !== "undefined") {
      const langStrings = t("hero_langs_typed_items")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
      if (langStrings.length) {
        new Typed(".lang-typed", {
          strings: langStrings,
          typeSpeed: 70,
          backSpeed: 35,
          backDelay: 1800,
          loop: true
        });
      }
    }
  });
})();

// Dynamic year
const currentYear = new Date().getFullYear();
const yearEl = document.getElementById("current_year");
if (yearEl) yearEl.innerText = currentYear;
