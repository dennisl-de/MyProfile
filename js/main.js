/* Dennis Linnert — Portfolio
   Vanilla JS, no dependencies. Navigation, scroll reveals, back-to-top,
   language-aware project cards (with auto-filter once featured repos exist),
   copy-email button, inline Formspree submission, and privacy dialog.
   The site is served from the /MyProfile/ subpath, so all paths stay relative. */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const i18n = window.PortfolioI18n;
  const t = (key) => (i18n ? i18n.t(key) : key);
  const activeLang = () => (i18n ? i18n.getLang() : "en");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Inline SVG icon set (stroke-based) ---------- */
  const icon = (name) => {
    const paths = {
      layers:
        '<path d="m12 2 8.5 4.75L12 11.5 3.5 6.75 12 2Z"/><path d="m3.5 12.25 8.5 4.75 8.5-4.75"/><path d="m3.5 17.25 8.5 4.75 8.5-4.75"/>',
      message:
        '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z"/><path d="M8 9h8"/><path d="M8 13h5"/>',
      graduation:
        '<path d="M22 10v6"/><path d="M2 10l10-5 10 5-10 5-10-5Z"/><path d="M6 12.2V17c3 3 9 3 12 0v-4.8"/>',
      shield:
        '<path d="M12 22s8-3.6 8-10V5.2L12 2 4 5.2V12c0 6.4 8 10 8 10Z"/><path d="m9 12 2 2 4-4.5"/>',
      app:
        '<rect width="18" height="18" x="3" y="3" rx="3"/><path d="M3 8h18"/><path d="M7 5.5h.01"/><path d="M10 5.5h.01"/>',
      code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
      database:
        '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
      sparkles:
        '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
      box:
        '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
      arrow: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    };
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (paths[name] || paths.box) +
      "</svg>"
    );
  };

  /* ---------- Footer year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile navigation ---------- */
  const navToggle = $("#nav-toggle");
  const navMenu = $("#nav-menu");

  const syncMenuLabel = () => {
    if (!navToggle || !navMenu) return;
    const open = navMenu.classList.contains("open");
    navToggle.setAttribute("aria-label", open ? t("nav.menuClose") : t("nav.menuOpen"));
  };

  const closeMenu = () => {
    if (!navToggle || !navMenu) return;
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    syncMenuLabel();
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      syncMenuLabel();
    });
    $$("a", navMenu).forEach((a) => a.addEventListener("click", closeMenu));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Nav scroll state + back-to-top ---------- */
  const nav = $(".nav");
  const toTop = $("#to-top");

  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 12);
    if (toTop) toTop.classList.toggle("visible", y > 560);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Active section highlighting ---------- */
  const navLinks = $$(".nav-links a[href^='#']");
  const sections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter((section) => section && section instanceof Element);

  if ("IntersectionObserver" in window && sections.length) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
          );
        });
      },
      { rootMargin: "-42% 0px -52% 0px" }
    );
    sections.forEach((section) => activeObserver.observe(section));
  }

  /* ---------- Scroll reveal (progressive enhancement) ---------- */
  const observeReveals = (root = document, stagger = false) => {
    const els = $$("[data-reveal]", root).filter(
      (el) => !el.classList.contains("is-visible")
    );
    if (!els.length) return;

    if (!("IntersectionObserver" in window) || reducedMotion) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (stagger) {
            const siblings = $$("[data-reveal]", entry.target.parentElement);
            const index = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = Math.min(index % 3, 2) * 80 + "ms";
          }
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => observer.observe(el));
  };

  observeReveals();

  /* ---------- Project cards from data/projects.json ---------- */
  const grid = $("#projects-grid");
  const filtersEl = $("#projects-filters");

  const escapeHtml = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch]
    );

  const isSafeUrl = (url) =>
    typeof url === "string" && /^https?:\/\//i.test(url.trim());

  const localized = (value, lang) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (typeof value[lang] === "string" && value[lang].trim()) return value[lang];
      if (typeof value.en === "string" && value.en.trim()) return value.en;
    }
    return value == null ? "" : String(value);
  };

  const renderCard = (project, source, lang, instantVisible) => {
    const title = localized(project.title, lang);
    const description = localized(project.description, lang);

    const isHandcoded = project.craft === "handcoded";
    const isAi = project.craft === "ai";
    const badgeText = isHandcoded
      ? t("proj.badgeHandcoded")
      : isAi
        ? t("proj.badgeAi")
        : source === "featured"
          ? t("proj.badgeFeatured")
          : "";
    const badgeKind = isHandcoded ? "handcoded" : isAi ? "ai" : "featured";
    const yearLabel = project.year ? String(project.year) : "";

    const metaHtml =
      badgeText || yearLabel
        ? '<div class="project-meta">' +
          (badgeText
            ? '<span class="project-badge project-badge-' +
              badgeKind +
              '">' +
              escapeHtml(badgeText) +
              "</span>"
            : "") +
          (yearLabel ? '<span class="project-year">' + escapeHtml(yearLabel) + "</span>" : "") +
          "</div>"
        : "";

    const tags = (project.tags || [])
      .map((tag) => "<li>" + escapeHtml(tag) + "</li>")
      .join("");

    const links = (project.links || [])
      .filter((link) => link && isSafeUrl(link.url))
      .map(
        (link) =>
          '<a href="' +
          escapeHtml(link.url.trim()) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(localized(link.label, lang)) +
          icon("arrow") +
          "</a>"
      )
      .join("");

    const article = document.createElement("article");
    article.className = instantVisible ? "project-card is-visible" : "project-card";
    article.setAttribute("data-reveal", "");
    article.setAttribute("data-source", source);
    article.innerHTML =
      '<div class="project-media">' +
      (project.image
        ? '<img src="' +
          escapeHtml(project.image) +
          '" alt="" loading="lazy" decoding="async" />'
        : "") +
      '<div class="project-icon">' +
      icon(project.icon) +
      "</div>" +
      "</div>" +
      '<div class="project-body">' +
      metaHtml +
      '<h3 class="project-title">' +
      escapeHtml(title) +
      "</h3>" +
      '<p class="project-desc">' +
      escapeHtml(description) +
      "</p>" +
      (tags ? '<ul class="project-tags">' + tags + "</ul>" : "") +
      (links ? '<div class="project-links">' + links + "</div>" : "") +
      "</div>";

    const img = $("img", article);
    if (img) img.addEventListener("error", () => img.remove());

    return article;
  };

  let projectsData = null;
  let projectsFailed = false;
  let projectsInitialized = false;
  let activeFilter = "all";

  const renderFilters = (featuredCount, coreCount) => {
    if (!filtersEl) return;
    if (featuredCount === 0 || coreCount === 0) {
      filtersEl.hidden = true;
      filtersEl.innerHTML = "";
      activeFilter = "all";
      return;
    }

    const tabs = [
      { id: "all", label: t("proj.filterAll") + " (" + (featuredCount + coreCount) + ")" },
      { id: "featured", label: t("proj.filterFeatured") + " (" + featuredCount + ")" },
      { id: "core", label: t("proj.filterHandcoded") + " (" + coreCount + ")" },
    ];

    filtersEl.hidden = false;
    filtersEl.innerHTML = tabs
      .map(
        (tab) =>
          '<button type="button" class="filter-btn' +
          (activeFilter === tab.id ? " is-active" : "") +
          '" role="tab" aria-selected="' +
          String(activeFilter === tab.id) +
          '" data-filter="' +
          tab.id +
          '">' +
          escapeHtml(tab.label) +
          "</button>"
      )
      .join("");
  };

  if (filtersEl) {
    filtersEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      const next = btn.getAttribute("data-filter");
      if (!next || next === activeFilter) return;
      activeFilter = next;
      renderProjects(true);
    });
  }

  const renderProjects = (instant = false) => {
    if (!grid) return;
    grid.innerHTML = "";

    if (!projectsData) {
      if (projectsFailed) {
        grid.innerHTML =
          '<p class="projects-loading">' +
          escapeHtml(t("proj.error")) +
          ' <a href="https://github.com/dennisl-de?tab=repositories" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(t("proj.errorLink")) +
          "</a></p>";
      } else {
        grid.innerHTML =
          '<p class="projects-loading">' + escapeHtml(t("proj.loading")) + "</p>";
      }
      return;
    }

    const lang = activeLang();
    const featured = Array.isArray(projectsData.featured) ? projectsData.featured : [];
    const core = Array.isArray(projectsData.core) ? projectsData.core : [];

    renderFilters(featured.length, core.length);

    /* Featured GitHub builds render first so new work always leads. */
    const ordered = [];
    if (activeFilter === "all" || activeFilter === "featured") {
      featured.forEach((p) => ordered.push({ project: p, source: "featured" }));
    }
    if (activeFilter === "all" || activeFilter === "core") {
      core.forEach((p) => ordered.push({ project: p, source: "core" }));
    }

    const instantVisible = instant || projectsInitialized;
    ordered.forEach(({ project, source }) =>
      grid.appendChild(renderCard(project, source, lang, instantVisible))
    );

    if (!projectsInitialized) {
      projectsInitialized = true;
      observeReveals(grid, true);
    }
  };

  if (grid) {
    fetch("data/projects.json")
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        projectsData = data;
        renderProjects(false);
      })
      .catch(() => {
        projectsFailed = true;
        renderProjects(false);
      });
  }

  /* ---------- Copy email button ---------- */
  const copyBtn = $("#copy-email");
  let copyTimer = null;

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-copy-email");
      if (!email) return;

      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          ok = true;
        }
      } catch (_) {
        ok = false;
      }

      if (!ok) {
        const tmp = document.createElement("textarea");
        tmp.value = email;
        tmp.setAttribute("readonly", "");
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        try {
          ok = document.execCommand("copy");
        } catch (_) {
          ok = false;
        }
        tmp.remove();
      }

      if (ok) {
        copyBtn.textContent = t("contact.copied");
        copyBtn.classList.add("is-copied");
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.textContent = t("contact.copy");
          copyBtn.classList.remove("is-copied");
        }, 2000);
      }
    });
  }

  /* ---------- Progressive inline Formspree submission ---------- */
  const contactForm = $("#contact-form");
  const formStatus = $("#form-status");
  let formStatusKey = "";

  const setFormStatus = (type, key) => {
    if (!formStatus) return;
    formStatusKey = key;
    formStatus.hidden = !key;
    formStatus.textContent = key ? t(key) : "";
    formStatus.className = "form-status" + (type ? " is-" + type : "");
  };

  if (contactForm && "fetch" in window) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submitBtn = $('button[type="submit"]', contactForm);
      const submitLabel = submitBtn ? $("[data-i18n]", submitBtn) : null;

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = t("contact.sending");
      setFormStatus("", "");

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" },
        });
        if (response.ok) {
          contactForm.reset();
          setFormStatus("success", "contact.success");
        } else {
          setFormStatus("error", "contact.error");
        }
      } catch (_) {
        setFormStatus("error", "contact.error");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = t("contact.submit");
      }
    });
  }

  /* ---------- Privacy dialog ---------- */
  const privacyOpen = $("#privacy-open");
  const privacyDialog = $("#privacy-dialog");
  const privacyClose = $("#privacy-close");

  if (privacyOpen && privacyDialog) {
    privacyOpen.addEventListener("click", () => {
      if (typeof privacyDialog.showModal === "function") {
        privacyDialog.showModal();
      } else {
        privacyDialog.setAttribute("open", "");
      }
    });
    if (privacyClose) {
      privacyClose.addEventListener("click", () => {
        if (typeof privacyDialog.close === "function") {
          privacyDialog.close();
        } else {
          privacyDialog.removeAttribute("open");
        }
      });
    }
    privacyDialog.addEventListener("click", (event) => {
      if (event.target === privacyDialog && typeof privacyDialog.close === "function") {
        privacyDialog.close();
      }
    });
  }

  document.addEventListener("langchange", () => {
    syncMenuLabel();
    renderProjects(true);
    if (copyBtn && copyBtn.classList.contains("is-copied")) {
      copyBtn.textContent = t("contact.copied");
    }
    if (formStatus && !formStatus.hidden && formStatusKey) {
      formStatus.textContent = t(formStatusKey);
    }
  });
})();
