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

  /* ---------- Theme toggle (Light / Dark) ---------- */
  const themeToggle = $("#theme-toggle");
  const themeIcon = $("#theme-icon");
  const metaTheme = $("#meta-theme-color");

  const getTheme = () =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

  const syncThemeUI = (theme) => {
    if (themeIcon) {
      themeIcon.innerHTML =
        theme === "dark"
          ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
          : '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#0b0e14" : "#f6f4ef");
    }
    if (window.KineticScene) {
      window.KineticScene.setTheme(theme);
    }
  };

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = getTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {
        /* storage may be unavailable */
      }
      syncThemeUI(next);
    });
  }
  syncThemeUI(getTheme());

  /* ---------- Nav scroll state, progress bar, state pill & back-to-top ---------- */
  const nav = $(".nav");
  const toTop = $("#to-top");
  const progressBar = $("#scroll-progress");
  const stateLabel = $("#state-label");

  const onScroll = () => {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, y / maxScroll));

    if (nav) nav.classList.toggle("scrolled", y > 12);
    if (toTop) toTop.classList.toggle("visible", y > 480);
    if (progressBar) progressBar.style.width = (progress * 100).toFixed(2) + "%";
    if (window.KineticScene) window.KineticScene.setScroll(progress);

    if (stateLabel) {
      if (progress < 0.24) stateLabel.textContent = t("state.overview");
      else if (progress < 0.56) stateLabel.textContent = t("state.projects");
      else if (progress < 0.82) stateLabel.textContent = t("state.background");
      else stateLabel.textContent = t("state.contact");
    }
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
            entry.target.style.transitionDelay = Math.min(index, 5) * 40 + "ms";
          }
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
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

    article.addEventListener("mouseenter", () => {
      if (window.KineticScene) window.KineticScene.setHover(1);
    });
    article.addEventListener("mouseleave", () => {
      if (window.KineticScene) window.KineticScene.setHover(0);
    });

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

  const createProjectsGroup = (key, titleText, subText, items, source, lang, instantVisible) => {
    const group = document.createElement("div");
    group.className = "projects-group";
    group.setAttribute("data-group", key);

    const head = document.createElement("div");
    head.className = "projects-group-head";
    head.innerHTML =
      '<div class="projects-group-titles">' +
      '<h3 class="projects-group-title">' +
      escapeHtml(titleText) +
      "</h3>" +
      '<p class="projects-group-sub">' +
      escapeHtml(subText) +
      "</p>" +
      "</div>" +
      '<span class="projects-group-count">' +
      items.length +
      "</span>";
    group.appendChild(head);

    const cardsGrid = document.createElement("div");
    cardsGrid.className = "projects-grid";
    items.forEach((project) =>
      cardsGrid.appendChild(renderCard(project, source, lang, instantVisible))
    );
    group.appendChild(cardsGrid);
    return group;
  };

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

    const instantVisible = instant || projectsInitialized;

    if ((activeFilter === "all" || activeFilter === "featured") && featured.length) {
      grid.appendChild(
        createProjectsGroup(
          "featured",
          t("proj.groupFeatured"),
          t("proj.groupFeaturedSub"),
          featured,
          "featured",
          lang,
          instantVisible
        )
      );
    }

    if ((activeFilter === "all" || activeFilter === "core") && core.length) {
      grid.appendChild(
        createProjectsGroup(
          "core",
          t("proj.groupCore"),
          t("proj.groupCoreSub"),
          core,
          "core",
          lang,
          instantVisible
        )
      );
    }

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

  /* ---------- Interactive Core Stack & AI Workflow Explorer ---------- */
  const stackTabsEl = $("#stack-tabs");
  const stackGridEl = $("#stack-grid");
  const stackDetailEl = $("#stack-detail");

  const stackTabs = [
    { id: "all", label: () => t("stack.tabAll") },
    { id: "data", label: () => t("stack.tabData") },
    { id: "ml", label: () => t("stack.tabMl") },
    { id: "agents", label: () => t("stack.tabAgents") },
    { id: "fullstack", label: () => t("stack.tabFullstack") },
  ];

  const stackModeLabels = {
    handson: () => t("stack.modeHandsOn"),
    research: () => t("stack.modeResearch"),
    agents: () => t("stack.modeAgents"),
    orchestrated: () => t("stack.modeOrchestrated"),
  };

  const stackItems = [
    {
      id: "databricks",
      domain: "data",
      mode: "handson",
      name: "Databricks & Spark",
      en: {
        summary:
          "Production ETL/ELT pipelines, Delta Lake tables, and scheduled analytics workflows.",
        where: "Netze BW GmbH (Daily production)",
      },
      de: {
        summary:
          "Produktive ETL/ELT-Pipelines, Delta-Lake-Tabellen und automatisierte Analytics-Workflows.",
        where: "Netze BW GmbH (Produktivbetrieb)",
      },
    },
    {
      id: "sql",
      domain: "data",
      mode: "handson",
      name: "SQL",
      en: {
        summary:
          "Clean analytical data models, window functions, CTEs, and performant reporting layers.",
        where: "Netze BW GmbH · Mercedes-Benz Tech Innovation",
      },
      de: {
        summary:
          "Saubere analytische Datenmodelle, Window Functions, CTEs und performante Reporting-Layer.",
        where: "Netze BW GmbH · Mercedes-Benz Tech Innovation",
      },
    },
    {
      id: "powerbi",
      domain: "data",
      mode: "handson",
      name: "Power BI & DAX",
      en: {
        summary:
          "Star-schema semantic models, DAX measures, Power Query, and department-wide BI architectures.",
        where: "Netze BW GmbH · Mercedes-Benz Tech Innovation",
      },
      de: {
        summary:
          "Star-Schema-Datenmodelle, DAX-Measures, Power Query und abteilungsweite BI-Architekturen.",
        where: "Netze BW GmbH · Mercedes-Benz Tech Innovation",
      },
    },
    {
      id: "python",
      domain: "data",
      mode: "handson",
      name: "Python",
      en: {
        summary:
          "Data wrangling, Parquet pipelines, NumPy algorithms, and operationalizing ML models.",
        where: "Netze BW · Uni foundations · Open-data builds",
      },
      de: {
        summary:
          "Datenverarbeitung, Parquet-Pipelines, NumPy-Algorithmen und Operationalisierung von ML-Modellen.",
        where: "Netze BW · Uni-Grundlagen · Open-Data-Projekte",
      },
      hasProjectLink: true,
    },
    {
      id: "parquet",
      domain: "data",
      mode: "handson",
      name: "Parquet & Open Data",
      en: {
        summary:
          "Columnar long-term open-data archives and lightweight analytics pipelines at zero hosting cost.",
        where: "Ulm & Neu-Ulm Digital Twin (UlmMining)",
      },
      de: {
        summary:
          "Spaltenbasierte Langzeit-Open-Data-Archive und schlanke Analytics-Pipelines zum Nulltarif.",
        where: "Ulm & Neu-Ulm Digital Twin (UlmMining)",
      },
      hasProjectLink: true,
    },
    {
      id: "foundry",
      domain: "data",
      mode: "handson",
      name: "Palantir Foundry",
      en: {
        summary:
          "Enterprise data integration, ontology modeling, and cross-team analytics pipelines.",
        where: "Enterprise analytics workflows",
      },
      de: {
        summary:
          "Enterprise-Datenintegration, Ontologie-Modellierung und teamübergreifende Analytics-Pipelines.",
        where: "Enterprise-Analytics-Workflows",
      },
    },
    {
      id: "pytorch",
      domain: "ml",
      mode: "research",
      name: "PyTorch & PyG (GNNs)",
      en: {
        summary:
          "Graph Neural Networks for molecular property prediction and deep learning research architectures.",
        where: "Master’s Thesis at Boehringer Ingelheim (Grade 1.0) · NLP (Bengio 2003)",
      },
      de: {
        summary:
          "Graph Neural Networks zur Vorhersage molekularer Eigenschaften und Deep-Learning-Architekturen.",
        where: "Masterarbeit bei Boehringer Ingelheim (Note 1,0) · NLP (Bengio 2003)",
      },
      hasProjectLink: true,
    },
    {
      id: "classical-ml",
      domain: "ml",
      mode: "handson",
      name: "Random Forests, SHAP & Clustering",
      en: {
        summary:
          "Tabular classification, feature attribution with SHAP, PCA, and density clustering from scratch.",
        where: "DBSCAN & Threat Detection · HR Analytics",
      },
      de: {
        summary:
          "Tabellarische Klassifikation, Erklärbarkeit mit SHAP, PCA und dichtebasiertes Clustering.",
        where: "DBSCAN & Threat Detection · HR Analytics",
      },
      hasProjectLink: true,
    },
    {
      id: "econometrics",
      domain: "ml",
      mode: "research",
      name: "Econometrics & R",
      en: {
        summary:
          "Panel data regression, statistical inference, and quantitative hypothesis testing.",
        where: "B.Sc. Economics, University of Konstanz",
      },
      de: {
        summary:
          "Paneldatenregression, statistische Inferenz und quantitative Hypothesentests.",
        where: "B.Sc. VWL, Universität Konstanz",
      },
    },
    {
      id: "agentic-coding",
      domain: "agents",
      mode: "agents",
      name: "Agentic Coding Workflows",
      en: {
        summary:
          "Driving coding agents (Claude Code, OpenCode, Antigravity, Codex) from architecture spec to shipped product.",
        where: "Side projects · Digital Twin · Tooling",
      },
      de: {
        summary:
          "Steuerung von Coding-Agenten (Claude Code, OpenCode, Antigravity, Codex) von der Architektur bis zum Live-Deploy.",
        where: "Eigene KI-Projekte · Digital Twin · Tooling",
      },
      hasProjectLink: true,
    },
    {
      id: "harnesses",
      domain: "agents",
      mode: "agents",
      name: "Agent Harnesses & Skills",
      en: {
        summary:
          "Designing AGENTS.md rules, SKILL.md playbooks, subagent delegation, and guardrails for repeatable results.",
        where: "Project templates & multi-agent workflows",
      },
      de: {
        summary:
          "Aufbau von AGENTS.md-Regeln, SKILL.md-Playbooks, Subagent-Delegation und Leitplanken für reproduzierbare Ergebnisse.",
        where: "Projekt-Templates & Multi-Agent-Workflows",
      },
    },
    {
      id: "context-eng",
      domain: "agents",
      mode: "agents",
      name: "Spec & Context Engineering",
      en: {
        summary:
          "Breaking ideas into clear constraints, data contracts, kill criteria, and focused task briefs.",
        where: "AI-assisted product development",
      },
      de: {
        summary:
          "Übersetzung von Ideen in klare Constraints, Datenverträge, Abbruchkriterien und fokussierte Task-Briefs.",
        where: "KI-gestützte Produktentwicklung",
      },
    },
    {
      id: "mcp-tools",
      domain: "agents",
      mode: "agents",
      name: "MCP & CLI Orchestration",
      en: {
        summary:
          "Connecting agents safely with GitHub, browser verification, APIs, and local automation scripts.",
        where: "Portfolio pipeline & AI build workflows",
      },
      de: {
        summary:
          "Sichere Einbindung von GitHub, Browser-Checks, APIs und lokalen Automatisierungs-Skripten in Agent-Workflows.",
        where: "Portfolio-Pipeline & KI-Build-Workflows",
      },
    },
    {
      id: "qa-eval",
      domain: "agents",
      mode: "agents",
      name: "Verification & Diff Review",
      en: {
        summary:
          "Enforcing automated test suites, accessibility/contrast gates, and critical human review of AI output.",
        where: "Every AI-built repository",
      },
      de: {
        summary:
          "Automatisierte Test-Suites, A11y-/Kontrast-Checks und kritische Prüfung jeder KI-generierten Änderung.",
        where: "Jedes KI-gestützte Repository",
      },
    },
    {
      id: "nextjs-ts",
      domain: "fullstack",
      mode: "orchestrated",
      name: "Next.js & TypeScript",
      en: {
        summary:
          "Steered and shipped via AI agents: interactive web frontends with clean architecture, strong UX, and static/edge hosting.",
        where: "Ulm & Neu-Ulm Digital Twin",
      },
      de: {
        summary:
          "Über KI-Agenten gesteuert und ausgeliefert: interaktive Web-Frontends mit sauberer Architektur und Edge-Hosting.",
        where: "Ulm & Neu-Ulm Digital Twin",
      },
      hasProjectLink: true,
    },
    {
      id: "maplibre",
      domain: "fullstack",
      mode: "orchestrated",
      name: "MapLibre 3D & GeoJSON",
      en: {
        summary:
          "Agent-implemented 3D urban maps, live transit/parking layers, flood gauges, and routing overlays.",
        where: "Ulm & Neu-Ulm Digital Twin",
      },
      de: {
        summary:
          "Mit Agenten umgesetzte 3D-Stadtkarten, Live-ÖPNV-/Parkhaus-Layer, Pegelstände und Routing-Overlays.",
        where: "Ulm & Neu-Ulm Digital Twin",
      },
      hasProjectLink: true,
    },
    {
      id: "apis-backend",
      domain: "fullstack",
      mode: "orchestrated",
      name: "FastAPI, REST & Java",
      en: {
        summary:
          "Backend endpoints, OpenAI/LLM integrations, and schema-validated services (both hand-written in uni and agent-scaled).",
        where: "AI Tutoring REST Service · Side projects",
      },
      de: {
        summary:
          "Backend-Endpunkte, LLM-Integrationen und schema-validierte Services (teils aus der Uni, teils mit Agenten skaliert).",
        where: "Tutoring-REST-Service · KI-Projekte",
      },
      hasProjectLink: true,
    },
    {
      id: "docker-ci",
      domain: "fullstack",
      mode: "orchestrated",
      name: "Docker, GitHub Actions & Vercel",
      en: {
        summary:
          "Automated deployments, reproducible environments, scheduled data jobs, and zero-cost hosting setups.",
        where: "GitHub Pages · Vercel · Data pipelines",
      },
      de: {
        summary:
          "Automatisierte Deployments, reproduzierbare Umgebungen, geplante Datenjobs und Zero-Cost-Hosting.",
        where: "GitHub Pages · Vercel · Datenpipelines",
      },
    },
  ];

  let activeStackDomain = "all";
  let activeSkillId = "agentic-coding";

  const renderStackDetail = (skill, lang) => {
    if (!stackDetailEl || !skill) return;
    const copy = skill[lang] || skill.en;
    const modeLabel = stackModeLabels[skill.mode] ? stackModeLabels[skill.mode]() : "";

    stackDetailEl.innerHTML =
      '<div class="stack-detail-top">' +
      '<h4 class="stack-detail-title">' +
      escapeHtml(skill.name) +
      "</h4>" +
      '<span class="stack-mode-badge stack-mode-' +
      escapeHtml(skill.mode) +
      '">' +
      escapeHtml(modeLabel) +
      "</span>" +
      "</div>" +
      '<p class="stack-detail-summary">' +
      escapeHtml(copy.summary) +
      "</p>" +
      '<div class="stack-detail-footer">' +
      '<p class="stack-detail-where"><span>' +
      escapeHtml(t("stack.whereLabel")) +
      ":</span> " +
      escapeHtml(copy.where) +
      "</p>" +
      (skill.hasProjectLink
        ? '<a class="stack-detail-link" href="#projects">' +
          escapeHtml(t("stack.projectJump")) +
          icon("arrow") +
          "</a>"
        : "") +
      "</div>";
  };

  const renderStackExplorer = () => {
    if (!stackTabsEl || !stackGridEl || !stackDetailEl) return;
    const lang = activeLang();

    const visibleItems =
      activeStackDomain === "all"
        ? stackItems
        : stackItems.filter((item) => item.domain === activeStackDomain);

    if (!visibleItems.some((item) => item.id === activeSkillId) && visibleItems.length) {
      activeSkillId = visibleItems[0].id;
    }

    stackTabsEl.innerHTML = stackTabs
      .map((tab) => {
        const count =
          tab.id === "all"
            ? stackItems.length
            : stackItems.filter((item) => item.domain === tab.id).length;
        const selected = activeStackDomain === tab.id;
        return (
          '<button type="button" class="stack-tab' +
          (selected ? " is-active" : "") +
          '" role="tab" aria-selected="' +
          String(selected) +
          '" data-stack-tab="' +
          tab.id +
          '">' +
          escapeHtml(tab.label()) +
          ' <span class="stack-tab-count">' +
          count +
          "</span></button>"
        );
      })
      .join("");

    stackGridEl.innerHTML = visibleItems
      .map((item) => {
        const selected = item.id === activeSkillId;
        return (
          '<button type="button" class="stack-chip' +
          (selected ? " is-selected" : "") +
          '" role="option" aria-selected="' +
          String(selected) +
          '" data-skill-id="' +
          item.id +
          '" data-mode="' +
          item.mode +
          '">' +
          '<span class="stack-chip-dot" aria-hidden="true"></span>' +
          '<span class="stack-chip-name">' +
          escapeHtml(item.name) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    const activeSkill =
      visibleItems.find((item) => item.id === activeSkillId) || visibleItems[0];
    renderStackDetail(activeSkill, lang);
  };

  if (stackTabsEl && stackGridEl && stackDetailEl) {
    stackTabsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-stack-tab]");
      if (!btn) return;
      const next = btn.getAttribute("data-stack-tab");
      if (!next || next === activeStackDomain) return;
      activeStackDomain = next;
      renderStackExplorer();
    });

    stackGridEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-skill-id]");
      if (!btn) return;
      const next = btn.getAttribute("data-skill-id");
      if (!next || next === activeSkillId) return;
      activeSkillId = next;
      renderStackExplorer();
    });

    stackGridEl.addEventListener("keydown", (event) => {
      const chips = $$("[data-skill-id]", stackGridEl);
      if (!chips.length) return;
      const idx = chips.indexOf(document.activeElement);
      if (idx < 0) return;

      let nextIdx = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIdx = (idx + 1) % chips.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIdx = (idx - 1 + chips.length) % chips.length;
      }
      if (nextIdx >= 0) {
        event.preventDefault();
        const nextId = chips[nextIdx].getAttribute("data-skill-id");
        if (nextId) {
          activeSkillId = nextId;
          renderStackExplorer();
          const refreshed = $('[data-skill-id="' + nextId + '"]', stackGridEl);
          if (refreshed) refreshed.focus();
        }
      }
    });

    renderStackExplorer();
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
    onScroll();
    renderProjects(true);
    renderStackExplorer();
    if (copyBtn && copyBtn.classList.contains("is-copied")) {
      copyBtn.textContent = t("contact.copied");
    }
    if (formStatus && !formStatus.hidden && formStatusKey) {
      formStatus.textContent = t(formStatusKey);
    }
  });
})();
