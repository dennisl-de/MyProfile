/* Dennis Linnert | Portfolio
   Client-side EN/DE internationalization. No build step, no dependencies.

   Resolution order: ?lang= -> localStorage.lang -> navigator.language (de* -> de, else en).
   Applies text via [data-i18n], rich text via [data-i18n-html], attributes via
   [data-i18n-attr="placeholder:key,aria-label:key"], plus document title/meta. */
(() => {
  "use strict";

  const dict = {
    en: {
      "meta.title": "Dennis Linnert | Data Analytics, BI and Applied ML",
      "meta.description":
        "Dennis Linnert, Data Analyst (M.Sc. AI and Data Analytics). Databricks pipelines, Power BI data models, and applied machine learning.",

      skip: "Skip to content",
      "nav.primary": "Primary",
      "nav.projects": "Projects",
      "nav.background": "Background",
      "nav.contact": "Contact",
      "nav.menuOpen": "Open menu",
      "nav.menuClose": "Close menu",
      "lang.switch": "Switch to German",

      "hero.aria": "Introduction",
      "hero.title": "Hi, I’m Dennis.<br />Data pipelines, BI and applied ML.",
      "hero.intro":
        "Data Analyst at Netze BW (M.Sc. AI & Data Analytics). I build Databricks pipelines, Power BI data models, and applied ML tools.",
      "hero.ctaProjects": "View projects",
      "hero.ctaContact": "Get in touch",
      "hero.portraitAlt": "Portrait of Dennis Linnert",
      "hero.portraitRole": "Data Analyst · M.Sc. AI & Data Analytics",

      "proj.kicker": "Projects",
      "proj.title": "Selected projects",
      "proj.sub": "Production builds, ML applications, and pre-AI algorithmic foundations.",
      "proj.loading": "Loading projects…",
      "proj.more": "All repositories on GitHub",
      "proj.error": "Projects could not be loaded.",
      "proj.errorLink": "See them on GitHub",
      "proj.filterAria": "Filter projects",
      "proj.filterAll": "All",
      "proj.filterFeatured": "Featured",
      "proj.filterHandcoded": "Hand-coded · Pre-AI",
      "proj.badgeHandcoded": "Hand-coded · Pre-AI",
      "proj.badgeFeatured": "Featured",
      "proj.badgeAi": "AI-assisted",

      "bg.kicker": "Background",
      "bg.title": "Experience, education and stack",

      "exp.heading": "Experience",
      "exp.job1.date": "09/2025 – Present",
      "exp.job1.role": "Data Analyst",
      "exp.job1.text": "Databricks pipelines, SQL models, Power BI, and ML operationalization.",
      "exp.job2.date": "02/2025 – 08/2025",
      "exp.job2.role": "Master’s Thesis",
      "exp.job2.text": "Graph neural networks for molecular property prediction (grade 1.0).",
      "exp.job3.date": "10/2023 – 01/2025",
      "exp.job3.role": "Working Student, HR Analytics",
      "exp.job3.text": "Reporting, analytics, and applied AI prototypes.",
      "exp.job4.date": "09/2022 – 09/2023",
      "exp.job4.role": "Specialist, HR Analytics",
      "exp.job4.text":
        "HR dashboards, automated pipelines, statistical modeling, and Power BI rollout.",

      "edu.heading": "Education",
      "edu.m1.date": "2023 – 2025",
      "edu.m1.degree": "M.Sc. Artificial Intelligence & Data Analytics",
      "edu.m1.summary": "Grade 1.1 · Thesis: GNNs on quantum-chemical data (1.0)",
      "edu.b1.date": "2018 – 2022",
      "edu.b1.school": "University of Konstanz",
      "edu.b1.degree": "B.Sc. Economics",
      "edu.b1.summary": "Grade 1.7 · Thesis: Panel data econometrics in R",

      "stack.heading": "Core stack",
      "stack.dataLabel": "Data & Engineering",
      "stack.mlLabel": "ML & Methods",

      "contact.kicker": "Contact",
      "contact.title": "Get in touch",
      "contact.intro":
        "Open to conversations about data engineering, applied ML, and analytics projects. Send a note below or reach out directly.",
      "contact.copy": "Copy",
      "contact.copied": "Copied",
      "contact.copyAria": "Copy email address",
      "contact.formEmail": "Your email",
      "contact.formEmailPh": "your@email.com",
      "contact.formMessage": "Message",
      "contact.formMessagePh": "Write a short note about your question or project…",
      "contact.submit": "Send message",
      "contact.sending": "Sending…",
      "contact.success": "Thanks, your message has been sent. I’ll get back to you soon.",
      "contact.error": "Something went wrong while sending. Please try again or email me directly.",

      "footer.privacy": "Privacy",
      "privacy.title": "Privacy and Data Notice",
      "privacy.close": "Close",
      "privacy.p1":
        "This portfolio is a static website hosted on GitHub Pages. It sets no tracking cookies and loads all fonts locally, so no requests are sent to Google Fonts.",
      "privacy.p2":
        "Anonymous, cookieless page-view counts are measured with GoatCounter to understand general readership without identifying individual visitors.",
      "privacy.p3":
        "If you submit the contact form, your email address and message are transmitted via Formspree solely so I can respond to your inquiry.",
      toTop: "Back to top",
    },

    de: {
      "meta.title": "Dennis Linnert | Datenanalyse, BI und angewandtes ML",
      "meta.description":
        "Dennis Linnert, Data Analyst (M.Sc. AI and Data Analytics). Databricks-Pipelines, Power-BI-Datenmodelle und angewandtes Machine Learning.",

      skip: "Zum Inhalt springen",
      "nav.primary": "Hauptnavigation",
      "nav.projects": "Projekte",
      "nav.background": "Werdegang",
      "nav.contact": "Kontakt",
      "nav.menuOpen": "Menü öffnen",
      "nav.menuClose": "Menü schließen",
      "lang.switch": "Auf Englisch umschalten",

      "hero.aria": "Einleitung",
      "hero.title": "Hi, ich bin Dennis.<br />Datenpipelines, BI und angewandtes ML.",
      "hero.intro":
        "Data Analyst bei Netze BW (M.Sc. AI & Data Analytics). Ich entwickle Databricks-Pipelines, Power-BI-Datenmodelle und angewandte ML-Lösungen.",
      "hero.ctaProjects": "Projekte ansehen",
      "hero.ctaContact": "Kontakt",
      "hero.portraitAlt": "Porträt von Dennis Linnert",
      "hero.portraitRole": "Datenanalyst · M.Sc. AI & Data Analytics",

      "proj.kicker": "Projekte",
      "proj.title": "Ausgewählte Projekte",
      "proj.sub": "Produktiv-Projekte, ML-Anwendungen und vor-KI-Grundlagen.",
      "proj.loading": "Projekte werden geladen …",
      "proj.more": "Alle Repositories auf GitHub",
      "proj.error": "Projekte konnten nicht geladen werden.",
      "proj.errorLink": "Auf GitHub ansehen",
      "proj.filterAria": "Projekte filtern",
      "proj.filterAll": "Alle",
      "proj.filterFeatured": "Ausgewählt",
      "proj.filterHandcoded": "Handcodiert · Ohne KI",
      "proj.badgeHandcoded": "Handcodiert · Ohne KI",
      "proj.badgeFeatured": "Aktuell",
      "proj.badgeAi": "Mit KI",

      "bg.kicker": "Werdegang",
      "bg.title": "Erfahrung, Ausbildung und Stack",

      "exp.heading": "Erfahrung",
      "exp.job1.date": "09/2025 – heute",
      "exp.job1.role": "Data Analyst",
      "exp.job1.text": "Databricks-Pipelines, SQL-Modelle, Power BI und ML-Operationalisierung.",
      "exp.job2.date": "02/2025 – 08/2025",
      "exp.job2.role": "Masterarbeit",
      "exp.job2.text": "Graph Neural Networks zur Vorhersage molekularer Eigenschaften (Note 1,0).",
      "exp.job3.date": "10/2023 – 01/2025",
      "exp.job3.role": "Werkstudent, HR Analytics",
      "exp.job3.text": "Reporting, Analytics und angewandte KI-Prototypen.",
      "exp.job4.date": "09/2022 – 09/2023",
      "exp.job4.role": "Spezialist, HR Analytics",
      "exp.job4.text":
        "HR-Dashboards, automatisierte Pipelines, statistische Modelle und Power-BI-Rollout.",

      "edu.heading": "Ausbildung",
      "edu.m1.date": "2023 – 2025",
      "edu.m1.degree": "M.Sc. Artificial Intelligence & Data Analytics",
      "edu.m1.summary": "Note 1,1 · Thesis: GNNs auf quantenchemischen Daten (1,0)",
      "edu.b1.date": "2018 – 2022",
      "edu.b1.school": "Universität Konstanz",
      "edu.b1.degree": "B.Sc. Volkswirtschaftslehre",
      "edu.b1.summary": "Note 1,7 · Thesis: Paneldatenanalyse in R",

      "stack.heading": "Core-Stack",
      "stack.dataLabel": "Daten & Engineering",
      "stack.mlLabel": "ML & Methoden",

      "contact.kicker": "Kontakt",
      "contact.title": "Kontakt aufnehmen",
      "contact.intro":
        "Offen für Gespräche zu Data Engineering, angewandtem ML und Analytics-Projekten. Schreib mir über das Formular oder direkt per E-Mail.",
      "contact.copy": "Kopieren",
      "contact.copied": "Kopiert",
      "contact.copyAria": "E-Mail-Adresse kopieren",
      "contact.formEmail": "Deine E-Mail",
      "contact.formEmailPh": "deine@email.com",
      "contact.formMessage": "Nachricht",
      "contact.formMessagePh": "Kurze Nachricht zu deiner Frage oder Projektidee…",
      "contact.submit": "Nachricht senden",
      "contact.sending": "Wird gesendet …",
      "contact.success": "Danke, deine Nachricht wurde gesendet. Ich melde mich bald zurück.",
      "contact.error":
        "Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut oder schreib mir direkt per E-Mail.",

      "footer.privacy": "Datenschutz",
      "privacy.title": "Datenschutz-Hinweis",
      "privacy.close": "Schließen",
      "privacy.p1":
        "Dieses Portfolio ist eine rein statische Website auf GitHub Pages. Es werden keine Tracking-Cookies gesetzt und alle Schriftarten lokal ausgeliefert, sodass kein Abruf bei Google Fonts erfolgt.",
      "privacy.p2":
        "Zur groben Einordnung der Seitenaufrufe wird das datensparsame, cookiefreie Analyse-Tool GoatCounter eingesetzt, ohne einzelne Besucher zu identifizieren.",
      "privacy.p3":
        "Wenn du das Kontaktformular nutzt, werden E-Mail-Adresse und Nachricht über Formspree übermittelt, ausschließlich zur Beantwortung deiner Anfrage.",
      toTop: "Nach oben",
    },
  };

  const SUPPORTED = ["en", "de"];
  const STORAGE_KEY = "lang";
  let current = null;

  const resolveLang = () => {
    try {
      const param = new URLSearchParams(window.location.search).get("lang");
      if (SUPPORTED.includes(param)) return param;
    } catch (_) {
      /* ignore malformed queries */
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (_) {
      /* storage may be unavailable */
    }
    const navLang = String(navigator.language || "en").toLowerCase();
    return navLang.startsWith("de") ? "de" : "en";
  };

  const getLang = () => current || resolveLang();

  const t = (key, lang) => {
    const active = lang && dict[lang] ? lang : getLang();
    const value = dict[active] && dict[active][key];
    if (typeof value === "string") return value;
    const fallback = dict.en[key];
    return typeof fallback === "string" ? fallback : key;
  };

  const setMeta = (attr, name, content) => {
    const el = document.querySelector("meta[" + attr + '="' + name + '"]');
    if (el && typeof content === "string") el.setAttribute("content", content);
  };

  const applyLang = (lang) => {
    const active = SUPPORTED.includes(lang) ? lang : "en";
    current = active;
    const strings = dict[active];

    document.documentElement.lang = active;
    document.title = strings["meta.title"];
    setMeta("name", "description", strings["meta.description"]);
    setMeta("property", "og:title", strings["meta.title"]);
    setMeta("property", "og:description", strings["meta.description"]);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = strings[el.dataset.i18n];
      if (typeof value === "string") el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const value = strings[el.dataset.i18nHtml];
      if (typeof value === "string") el.innerHTML = value;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(",").forEach((pair) => {
        const split = pair.indexOf(":");
        if (split < 0) return;
        const attr = pair.slice(0, split).trim();
        const key = pair.slice(split + 1).trim();
        const value = strings[key];
        if (attr && typeof value === "string") el.setAttribute(attr, value);
      });
    });

    const target = active === "en" ? "de" : "en";
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.textContent = target.toUpperCase();
      btn.setAttribute("aria-label", strings["lang.switch"]);
    });

    try {
      localStorage.setItem(STORAGE_KEY, active);
    } catch (_) {
      /* storage may be unavailable */
    }

    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: active } }));
  };

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-lang-toggle]");
    if (!toggle) return;
    applyLang(getLang() === "de" ? "en" : "de");
  });

  window.PortfolioI18n = { applyLang, getLang, resolveLang, t, dict };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => applyLang(resolveLang()));
  } else {
    applyLang(resolveLang());
  }
})();
