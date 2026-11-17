/* Dennis Linnert — Portfolio
   Vanilla JS, no dependencies. Renders project cards from data/projects.json
   (relative fetch — site is served from the /MyProfile/ subpath). */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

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
      code:
        '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
      database:
        '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
      sparkles:
        '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
      box:
        '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
      arrow:
        '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    };
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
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

  const closeMenu = () => {
    if (!navToggle || !navMenu) return;
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Toggle menu");
    document.body.style.overflow = "";
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Toggle menu");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", navMenu).forEach((a) => a.addEventListener("click", closeMenu));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Nav scroll state + back-to-top ---------- */
  const nav = $(".nav");
  const toTop = $("#to-top");

  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 24);
    if (toTop) toTop.classList.toggle("visible", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Active section highlighting ---------- */
  const navLinks = $$('.nav-menu a[href^="#"]');
  const sections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter((s) => s && s instanceof Element);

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
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => activeObserver.observe(s));
  }

  /* ---------- Scroll reveal (staggered per container) ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Project cards from data/projects.json ---------- */
  const grid = $("#projects-grid");

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[ch]);

  const renderCard = (project, source) => {
    const imgAttr = project.image
      ? ' src="' + escapeHtml(project.image) + '" alt="" loading="lazy" onload="this.closest(\'.project-media\').classList.add(\'has-img\')" onerror="this.remove()"'
      : "";

    const tags = (project.tags || [])
      .map((t) => "<li>" + escapeHtml(t) + "</li>")
      .join("");

    const links = (project.links || [])
      .map(
        (l) =>
          '<a href="' + escapeHtml(l.url) + '" target="_blank" rel="noopener">' +
          escapeHtml(l.label) +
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
      (project.image ? "<img" + imgAttr + " />" : "") +
      '<div class="project-icon">' + icon(project.icon) + "</div>" +
      "</div>" +
      '<div class="project-body">' +
      "<h3 class=\"project-title\">" + escapeHtml(project.title) + "</h3>" +
      '<p class="project-desc">' + escapeHtml(project.description) + "</p>" +
      (tags ? '<ul class="project-tags">' + tags + "</ul>" : "") +
      (links ? '<div class="project-links">' + links + "</div>" : "") +
      "</div>";
    return article;
  };

  const renderProjects = (data) => {
    if (!grid) return;
    grid.innerHTML = "";
    const core = Array.isArray(data.core) ? data.core : [];
    const featured = Array.isArray(data.featured) ? data.featured : [];
    core.forEach((p) => grid.appendChild(renderCard(p, "core")));
    featured.forEach((p) => grid.appendChild(renderCard(p, "featured")));

    const cards = $$(".project-card", grid);
    if ("IntersectionObserver" in window && cards.length) {
      const cardObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const siblings = $$(".project-card", grid);
            const index = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay =
              Math.min(index % 3, 2) * 90 + "ms";
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
      );
      cards.forEach((c) => cardObserver.observe(c));
    } else {
      cards.forEach((c) => c.classList.add("is-visible"));
    }
  };

  if (grid) {
    fetch("data/projects.json")
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(renderProjects)
      .catch(() => {
        grid.innerHTML =
          '<p class="projects-loading">Projects could not be loaded — ' +
          'see them on <a href="https://github.com/Dennis9699?tab=repositories" target="_blank" rel="noopener">GitHub</a>.</p>';
      });
  }
})();
