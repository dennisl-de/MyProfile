/* Dennis Linnert | Portfolio
   Client-side EN/DE internationalization. No build step, no dependencies.

   Resolution order: ?lang= -> localStorage.lang -> navigator.language (de* -> de, else en).
   Applies text via [data-i18n], rich text via [data-i18n-html], attributes via
   [data-i18n-attr="placeholder:key,aria-label:key"], plus document title/meta. */
(() => {
  "use strict";

  const dict = {
    en: {
      "meta.title": "Dennis Linnert | AI Systems, Digitalization & Data Analytics",
      "meta.description":
        "Dennis Linnert, Data Analyst and AI Builder (M.Sc.). Grounded in BI, analytics engineering, and applied machine learning, actively building practical AI systems and digitalization solutions in Germany.",

      skip: "Skip to content",
      "nav.primary": "Primary",
      "nav.about": "About",
      "nav.experience": "Experience",
      "nav.education": "Education",
      "nav.projects": "Projects",
      "nav.skills": "Skills",
      "nav.contact": "Contact",
      "nav.menuOpen": "Open menu",
      "nav.menuClose": "Close menu",
      "lang.switch": "Switch to German",

      "hero.kicker": "AI, Digitalization & Data Analytics",
      "hero.aria": "Introduction",
      "hero.title": "Hi, I’m Dennis. I turn data into <em>decisions</em> and practical AI.",
      "hero.intro":
        "With a strong foundation in data analytics, BI, and applied machine learning, I am now actively building in the AI space: practical AI tools, automated workflows, and hands-on digitalization solutions in Germany.",
      "hero.availability": "Building AI systems, analytics & digitalization projects",
      "hero.ctaProjects": "View projects",
      "hero.ctaContact": "Get in touch",
      "hero.portraitAlt": "Portrait of Dennis Linnert",

      "marquee.label": "Tools and technologies I work with",

      "about.kicker": "About",
      "about.title": "From solid data foundations to practical AI",
      "about.p1":
        "My background is built on <strong>data analytics</strong>, <strong>business intelligence</strong>, <strong>applied machine learning</strong>, and <strong>econometrics</strong>. Today I take that foundation further and actively build in the modern AI ecosystem, turning new AI capabilities into reliable software and workflows that drive real digitalization in Germany.",
      "about.p2":
        "Whether it is modernizing data workflows, building a practical AI prototype, or collaborating on digitalization projects in Germany: feel free to reach out.",
      "about.focusLabel": "Focus areas",
      "about.focus1": "AI Building",
      "about.focus2": "Digitalization (DE)",
      "about.focus3": "Applied Machine Learning",
      "about.focus4": "Analytics Engineering",
      "about.focus5": "Data Pipelines & BI",
      "about.currentLabel": "Currently",
      "about.currentAria": "Current position",
      "about.currentRole": "Data Analyst",
      "about.currentCompany": "Netze BW GmbH",
      "about.currentText":
        "Building and optimizing Databricks pipelines, SQL data models, Power BI reporting, and operationalized ML workflows in production, while expanding into applied AI and digitalization projects.",

      "pillars.aria": "Core focus areas",
      "pillars.p1.kicker": "01 · AI & Digitalization",
      "pillars.p1.title": "AI Systems and Digitalization",
      "pillars.p1.text":
        "Actively building practical AI applications, automated workflows, and modern digital tools that solve real operational bottlenecks in Germany.",
      "pillars.p2.kicker": "02 · Analytics & BI",
      "pillars.p2.title": "Data Pipelines and Analytics",
      "pillars.p2.text":
        "Reliable Databricks and SQL pipelines, clean data modeling, and decision-ready Power BI architectures running in production.",
      "pillars.p3.kicker": "03 · Modeling",
      "pillars.p3.title": "Applied Machine Learning",
      "pillars.p3.text":
        "Deep learning (PyTorch, GNNs), statistical modeling, and disciplined evaluation grounded in strong mathematical fundamentals.",

      "exp.kicker": "Experience",
      "exp.title": "Where I’ve worked",
      "exp.job1.date": "September 2025 – Present",
      "exp.job1.role": "Data Analyst",
      "exp.job1.text":
        "Focusing on data analytics and engineering with Databricks, SQL, Power BI, and Python to build and optimize dashboards, pipelines, and operationalize ML algorithms.",
      "exp.job2.date": "February 2025 – August 2025",
      "exp.job2.role": "Master’s Thesis: Graph Neural Networks for Molecular Property Prediction",
      "exp.job2.text":
        "Developed a graph neural network architecture for predicting quantum-chemical properties of molecules (final thesis grade: 1.0).",
      "exp.job3.date": "October 2023 – January 2025",
      "exp.job3.role": "Working Student, HR Analytics",
      "exp.job3.text":
        "Focused on reporting, analytics, and identifying and implementing practical AI use cases.",
      "exp.job4.date": "September 2022 – September 2023",
      "exp.job4.role": "Specialist, HR Analytics",
      "exp.job4.text":
        "Full-time HR analyst: reports, dashboards and KPIs, automated data processing, statistical and predictive analyses, and introduced a Power BI architecture in the department.",

      "edu.kicker": "Education",
      "edu.title": "Education",
      "edu.m1.date": "Sept 2023 – Aug 2025",
      "edu.m1.degree": "Master of Science, Artificial Intelligence & Data Analytics",
      "edu.m1.d1": "Final grade: <strong>1.1</strong>",
      "edu.m1.d2": "Main contents: Big Data & AI, Deep Learning & NLP",
      "edu.m1.d3":
        "Thesis: Deep Learning on Quantum-Chemical Simulation Data for Predicting Solubility (grade 1.0)",
      "edu.b1.date": "Sept 2018 – July 2022",
      "edu.b1.degree": "Bachelor of Science, Economics",
      "edu.b1.d1": "Final grade: <strong>1.7</strong>",
      "edu.b1.d2": "Thesis: Application of Panel Data Analysis in Econometrics using R",

      "proj.kicker": "Projects",
      "proj.title": "Selected work and foundations",
      "proj.sub":
        "Algorithms, APIs, and ML applications, including foundational implementations hand-coded from scratch before the agentic AI era.",
      "proj.loading": "Loading projects…",
      "proj.more": "All repositories on GitHub",
      "proj.error": "Projects could not be loaded.",
      "proj.errorLink": "See them on GitHub",
      "proj.filterAria": "Filter projects",
      "proj.filterAll": "All",
      "proj.filterFeatured": "Featured Builds",
      "proj.filterHandcoded": "Hand-coded · Pre-AI",
      "proj.badgeHandcoded": "Hand-coded · Pre-AI",
      "proj.badgeFeatured": "Featured Build",

      "skills.kicker": "Skills",
      "skills.title": "Skills and tools",
      "skills.group1": "Tools and Technologies",
      "skills.group2": "ML methods and libraries",

      "contact.kicker": "Contact",
      "contact.title": "Let’s talk",
      "contact.intro":
        "Open to discussions around AI applications, digitalization in Germany, data analytics, and concrete project collaborations. Send a note below or reach out directly.",
      "contact.emailAria": "Send email to Dennis Linnert",
      "contact.linkedinAria": "Dennis Linnert on LinkedIn",
      "contact.githubAria": "Dennis Linnert on GitHub",
      "contact.copy": "Copy",
      "contact.copied": "Copied",
      "contact.copyAria": "Copy email address",
      "contact.formEmail": "Your email",
      "contact.formEmailPh": "your@email.com",
      "contact.formMessage": "Message",
      "contact.formMessagePh": "Tell me briefly about your question or project idea…",
      "contact.submit": "Send message",
      "contact.sending": "Sending…",
      "contact.success": "Thanks, your message has been sent. I’ll get back to you soon.",
      "contact.error": "Something went wrong while sending. Please try again or email me directly.",

      "footer.built": "Hand-built with HTML, CSS & JavaScript",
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
      "meta.title": "Dennis Linnert | KI-Systeme, Digitalisierung & Datenanalyse",
      "meta.description":
        "Dennis Linnert, Data Analyst und AI Builder (M.Sc.). Starkes Fundament in BI, Datenanalyse und angewandtem Machine Learning, aktuell im aktiven Aufbau von KI-Lösungen und Digitalisierung in Deutschland.",

      skip: "Zum Inhalt springen",
      "nav.primary": "Hauptnavigation",
      "nav.about": "Über mich",
      "nav.experience": "Erfahrung",
      "nav.education": "Ausbildung",
      "nav.projects": "Projekte",
      "nav.skills": "Skills",
      "nav.contact": "Kontakt",
      "nav.menuOpen": "Menü öffnen",
      "nav.menuClose": "Menü schließen",
      "lang.switch": "Auf Englisch umschalten",

      "hero.kicker": "KI, Digitalisierung & Datenanalyse",
      "hero.aria": "Einleitung",
      "hero.title": "Hi, ich bin Dennis. Ich mache aus Daten <em>Entscheidungen</em> und echte KI-Systeme.",
      "hero.intro":
        "Mit einer starken Basis in Datenanalyse, BI und angewandtem Machine Learning baue ich aktuell gezielt in der KI-Welt auf: praxisnahe KI-Tools, automatisierte Workflows und konkrete Digitalisierungslösungen für Deutschland.",
      "hero.availability": "Fokus auf KI-Aufbau, Analytics & Digitalisierungsprojekte",
      "hero.ctaProjects": "Projekte ansehen",
      "hero.ctaContact": "Kontakt aufnehmen",
      "hero.portraitAlt": "Porträt von Dennis Linnert",

      "marquee.label": "Tools und Technologien, mit denen ich arbeite",

      "about.kicker": "Über mich",
      "about.title": "Von starken Datengrundlagen zu praktischer KI",
      "about.p1":
        "Meine Basis liegt in <strong>Datenanalyse</strong>, <strong>Business Intelligence</strong>, <strong>angewandtem Machine Learning</strong> und <strong>Ökonometrie</strong>. Heute baue ich auf genau diesem Fundament aktiv in der modernen KI-Welt auf: weg von bloßen Demos, hin zu verlässlichen KI-Anwendungen und Workflows, die echte Digitalisierung in Deutschland voranbringen.",
      "about.p2":
        "Ob moderne Daten-Workflows, ein konkreter KI-Prototyp oder gemeinsame Digitalisierungsprojekte in Deutschland: Melde dich gerne für einen Austausch oder eine Zusammenarbeit.",
      "about.focusLabel": "Schwerpunkte",
      "about.focus1": "KI-Aufbau",
      "about.focus2": "Digitalisierung (DE)",
      "about.focus3": "Angewandtes ML",
      "about.focus4": "Analytics Engineering",
      "about.focus5": "Datenpipelines & BI",
      "about.currentLabel": "Aktuell",
      "about.currentAria": "Aktuelle Position",
      "about.currentRole": "Data Analyst",
      "about.currentCompany": "Netze BW GmbH",
      "about.currentText":
        "Aufbau und Optimierung von Databricks-Pipelines, SQL-Datenmodellen, Power-BI-Reporting und operationalisiertem ML im Produktivbetrieb, ergänzt durch eigene KI- und Digitalisierungsprojekte.",

      "pillars.aria": "Kernkompetenzen",
      "pillars.p1.kicker": "01 · KI & Digitalisierung",
      "pillars.p1.title": "KI-Systeme und Digitalisierung",
      "pillars.p1.text":
        "Aktiver Aufbau praxisnaher KI-Anwendungen, automatisierter Workflows und moderner Softwarelösungen, die echte Digitalisierung in Deutschland voranbringen.",
      "pillars.p2.kicker": "02 · Analytics & BI",
      "pillars.p2.title": "Datenpipelines und Analytics",
      "pillars.p2.text":
        "Stabile Databricks- und SQL-Pipelines, saubere Datenmodelle und entscheidungsfähige Power-BI-Architekturen im Produktivbetrieb.",
      "pillars.p3.kicker": "03 · Modellierung",
      "pillars.p3.title": "Angewandtes Machine Learning",
      "pillars.p3.text":
        "Deep Learning (PyTorch, GNNs), statistische Modellierung und belastbare Evaluation auf solidem mathematischem Fundament.",

      "exp.kicker": "Erfahrung",
      "exp.title": "Wo ich gearbeitet habe",
      "exp.job1.date": "September 2025 – heute",
      "exp.job1.role": "Data Analyst",
      "exp.job1.text":
        "Schwerpunkt auf Datenanalyse und -engineering mit Databricks, SQL, Power BI und Python für Dashboards, Pipelines und die Operationalisierung von ML-Algorithmen.",
      "exp.job2.date": "Februar 2025 – August 2025",
      "exp.job2.role":
        "Masterarbeit: Graph Neural Networks zur Vorhersage molekularer Eigenschaften",
      "exp.job2.text":
        "Entwicklung einer Graph-Neural-Network-Architektur zur Vorhersage quantenchemischer Eigenschaften von Molekülen (Abschlussnote: 1,0).",
      "exp.job3.date": "Oktober 2023 – Januar 2025",
      "exp.job3.role": "Werkstudent, HR Analytics",
      "exp.job3.text":
        "Schwerpunkt auf Reporting, Analytics sowie Identifikation und Umsetzung praxisnaher KI-Anwendungsfälle.",
      "exp.job4.date": "September 2022 – September 2023",
      "exp.job4.role": "Spezialist, HR Analytics",
      "exp.job4.text":
        "Vollzeit-HR-Analyst: Berichte, Dashboards und KPIs, Automatisierung der Datenverarbeitung, statistische und prädiktive Analysen sowie Einführung einer Power-BI-Architektur in der Abteilung.",

      "edu.kicker": "Ausbildung",
      "edu.title": "Ausbildung",
      "edu.m1.date": "Sept. 2023 – Aug. 2025",
      "edu.m1.degree": "Master of Science, Artificial Intelligence & Data Analytics",
      "edu.m1.d1": "Abschlussnote: <strong>1,1</strong>",
      "edu.m1.d2": "Schwerpunkte: Big Data & KI, Deep Learning & NLP",
      "edu.m1.d3":
        "Thesis: Deep Learning auf quantenchemischen Simulationsdaten zur Vorhersage der Löslichkeit (Note 1,0)",
      "edu.b1.date": "Sept. 2018 – Juli 2022",
      "edu.b1.degree": "Bachelor of Science, Volkswirtschaftslehre",
      "edu.b1.d1": "Abschlussnote: <strong>1,7</strong>",
      "edu.b1.d2": "Thesis: Anwendung der Paneldatenanalyse in der Ökonometrie mit R",

      "proj.kicker": "Projekte",
      "proj.title": "Ausgewählte Arbeiten und Grundlagen",
      "proj.sub":
        "Algorithmen, APIs und ML-Anwendungen, darunter fundamentale Implementierungen, noch vor der KI-Agenten-Ära von Grund auf selbst programmiert.",
      "proj.loading": "Projekte werden geladen …",
      "proj.more": "Alle Repositories auf GitHub",
      "proj.error": "Projekte konnten nicht geladen werden.",
      "proj.errorLink": "Auf GitHub ansehen",
      "proj.filterAria": "Projekte filtern",
      "proj.filterAll": "Alle",
      "proj.filterFeatured": "Ausgewählte Projekte",
      "proj.filterHandcoded": "Handcodiert · Ohne KI",
      "proj.badgeHandcoded": "Handcodiert · Ohne KI",
      "proj.badgeFeatured": "Aktuelles Projekt",

      "skills.kicker": "Skills",
      "skills.title": "Skills und Tools",
      "skills.group1": "Tools und Technologien",
      "skills.group2": "ML-Methoden und Bibliotheken",

      "contact.kicker": "Kontakt",
      "contact.title": "Lass uns reden",
      "contact.intro":
        "Offen für Austausch rund um KI-Anwendungen, Digitalisierung in Deutschland, Datenanalyse und konkrete Projektkooperationen. Schreib mir direkt über das Formular oder per E-Mail.",
      "contact.emailAria": "E-Mail an Dennis Linnert schreiben",
      "contact.linkedinAria": "Dennis Linnert auf LinkedIn",
      "contact.githubAria": "Dennis Linnert auf GitHub",
      "contact.copy": "Kopieren",
      "contact.copied": "Kopiert",
      "contact.copyAria": "E-Mail-Adresse kopieren",
      "contact.formEmail": "Deine E-Mail",
      "contact.formEmailPh": "deine@email.com",
      "contact.formMessage": "Nachricht",
      "contact.formMessagePh": "Worum geht es? Frage, Austausch oder konkrete Projektidee…",
      "contact.submit": "Nachricht senden",
      "contact.sending": "Wird gesendet …",
      "contact.success": "Danke, deine Nachricht wurde gesendet. Ich melde mich bald zurück.",
      "contact.error": "Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut oder schreib mir direkt per E-Mail.",

      "footer.built": "Handgebaut mit HTML, CSS & JavaScript",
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
