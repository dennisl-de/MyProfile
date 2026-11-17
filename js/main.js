/* Dennis Linnert — Portfolio
   Vanilla JS, no dependencies. Navigation, scroll reveals, back-to-top and
   language-aware project cards rendered from data/projects.json.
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

  /* ---------- Scroll reveal ---------- */
  const observeReveals = (root = document, stagger = false) => {
    const els = $$("[data-reveal]", root).filter(
      (el) => !el.classList.contains("is-visible")
    );
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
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

  const localized = (value, lang) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (typeof value[lang] === "string" && value[lang].trim()) return value[lang];
      if (typeof value.en === "string" && value.en.trim()) return value.en;
    }
    return value == null ? "" : String(value);
  };

  const renderCard = (project, source, lang) => {
    const title = localized(project.title, lang);
    const description = localized(project.description, lang);

    const tags = (project.tags || [])
      .map((tag) => "<li>" + escapeHtml(tag) + "</li>")
      .join("");

    const links = (project.links || [])
      .map(
        (link) =>
          '<a href="' +
          escapeHtml(link.url) +
          '" target="_blank" rel="noopener">' +
          escapeHtml(localized(link.label, lang)) +
          icon("arrow") +
          "</a>"
      )
      .join("");

    const article = document.createElement("article");
    article.className = "project-card";
    article.setAttribute("data-reveal", "");
    article.setAttribute("data-source", escapeHtml(source));
    article.innerHTML =
      '<div class="project-media">' +
      (project.image
        ? '<img src="' + escapeHtml(project.image) + '" alt="" loading="lazy" />'
        : "") +
      '<div class="project-icon">' + icon(project.icon) + "</div>" +
      "</div>" +
      '<div class="project-body">' +
      '<h3 class="project-title">' + escapeHtml(title) + "</h3>" +
      '<p class="project-desc">' + escapeHtml(description) + "</p>" +
      (tags ? '<ul class="project-tags">' + tags + "</ul>" : "") +
      (links ? '<div class="project-links">' + links + "</div>" : "") +
      "</div>";

    const img = $("img", article);
    if (img) img.addEventListener("error", () => img.remove());

    return article;
  };

  let projectsData = null;
  let projectsFailed = false;

  const renderProjects = () => {
    if (!grid) return;
    grid.innerHTML = "";

    if (!projectsData) {
      if (projectsFailed) {
        grid.innerHTML =
          '<p class="projects-loading">' +
          escapeHtml(t("proj.error")) +
          ' <a href="https://github.com/Dennis9699?tab=repositories" target="_blank" rel="noopener">' +
          escapeHtml(t("proj.errorLink")) +
          "</a></p>";
      } else {
        grid.innerHTML =
          '<p class="projects-loading">' + escapeHtml(t("proj.loading")) + "</p>";
      }
      return;
    }

    const lang = activeLang();
    const core = Array.isArray(projectsData.core) ? projectsData.core : [];
    const featured = Array.isArray(projectsData.featured) ? projectsData.featured : [];

    core.forEach((project) => grid.appendChild(renderCard(project, "core", lang)));
    featured.forEach((project) => grid.appendChild(renderCard(project, "featured", lang)));

    observeReveals(grid, true);
  };

  if (grid) {
    fetch("data/projects.json")
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        projectsData = data;
        renderProjects();
      })
      .catch(() => {
        projectsFailed = true;
        renderProjects();
      });
  }

  document.addEventListener("langchange", () => {
    syncMenuLabel();
    renderProjects();
  });
})();
