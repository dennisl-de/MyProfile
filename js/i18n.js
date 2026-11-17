/* Dennis Linnert — Portfolio
   Client-side EN/DE internationalization. No build step, no dependencies.

   Resolution order: ?lang= -> localStorage.lang -> navigator.language (de* -> de, else en).
   Applies text via [data-i18n], rich text via [data-i18n-html], attributes via
   [data-i18n-attr="placeholder:key,aria-label:key"], plus document title/meta. */
(() => {
  "use strict";

  const dict = {
    en: {
      "meta.title": "Dennis Linnert — AI & Data Analytics",
      "meta.description":
        "Portfolio of Dennis Linnert — AI & data analytics enthusiast. Machine learning, data engineering and analytics projects: GNNs, NLP, clustering and production-grade ML applications.",

      skip: "Skip to content",
      "nav.primary": "Primary",
      "nav.home": "Back to top",
      "nav.about": "About",
      "nav.experience": "Experience",
      "nav.education": "Education",
      "nav.projects": "Projects",
      "nav.skills": "Skills",
      "nav.contact": "Contact",
      "nav.menuOpen": "Open menu",
      "nav.menuClose": "Close menu",
      "lang.switch": "Switch to German",

      "hero.kicker": "AI & Data Analytics",
      "hero.aria": "Introduction",
      "hero.title": "Hi, I’m Dennis — I turn data into <em>decisions</em>.",
      "hero.intro":
        "With a background in AI, econometrics, quantitative optimization and especially data analytics, I enjoy applying state-of-the-art algorithms to real-world problems — from raw data to shipped products.",
      "hero.availability": "Open to AI & analytics collaborations",
      "hero.ctaProjects": "View projects",
      "hero.ctaContact": "Get in touch",

      "marquee.label": "Tools and technologies I work with",

      "about.kicker": "About",
      "about.title": "A little about me",
      "about.p1":
        "I’m Dennis, an AI and data analytics enthusiast with a background in <strong>artificial intelligence</strong>, <strong>econometrics</strong> and <strong>quantitative optimization</strong>. I like the whole journey of a data product: understanding the question, exploring messy data, building and evaluating models, and shipping something people actually use.",
      "about.p2":
        "Feel free to reach out for collaboration on AI and analytics topics — or if you just want to talk data.",
      "about.focusLabel": "Focus areas",
      "about.focus1": "Deep Learning",
      "about.focus2": "Data Engineering",
      "about.focus3": "MLOps",
      "about.focus4": "Analytics & BI",
      "about.focus5": "Econometrics",
      "about.currentLabel": "Currently",
      "about.currentAria": "Current position",
      "about.currentRole": "Data Analyst",
      "about.currentCompany": "Netze BW GmbH",
      "about.currentText":
        "Working in data analytics and engineering — Databricks, SQL, Power BI and Python for dashboards, pipelines and operationalized ML.",

      "exp.kicker": "Experience",
      "exp.title": "Where I’ve worked",
      "exp.job1.date": "September 2025 — Present",
      "exp.job1.role": "Data Analyst",
      "exp.job1.text":
        "Focusing on data analytics and engineering — mainly using Databricks, SQL, Power BI and Python to build and optimize dashboards, pipelines and operationalize ML algorithms.",
      "exp.job2.date": "February 2025 — August 2025",
      "exp.job2.role": "Master’s Thesis: Graph Neural Networks for Molecular Property Prediction",
      "exp.job2.text":
        "Developed a graph neural network architecture for predicting quantum-chemical properties of molecules.",
      "exp.job3.date": "October 2023 — January 2025",
      "exp.job3.role": "Working Student, HR Analytics",
      "exp.job3.text":
        "Focus on reporting and analytics, discovering and implementing AI use cases.",
      "exp.job4.date": "September 2022 — September 2023",
      "exp.job4.role": "Specialist, HR Analytics",
      "exp.job4.text":
        "Full-time HR analyst: reports, dashboards and KPIs, automated data processing, statistical and predictive analyses, and introduced a Power BI architecture in the department.",

      "edu.kicker": "Education",
      "edu.title": "Education",
      "edu.m1.date": "Sept 2023 — Aug 2025",
      "edu.m1.degree": "Master of Science, Artificial Intelligence & Data Analytics",
      "edu.m1.d1": "Final grade: <strong>1.1</strong>",
      "edu.m1.d2": "Main contents: Big Data & AI, Deep Learning & NLP",
      "edu.m1.d3":
        "Thesis: Deep Learning on Quantum-Chemical Simulation Data for Predicting Solubility (grade 1.0)",
      "edu.b1.date": "Sept 2018 — July 2022",
      "edu.b1.degree": "Bachelor of Science, Economics",
      "edu.b1.d1": "Final grade: <strong>1.7</strong>",
      "edu.b1.d2": "Thesis: Application of Panel Data Analysis in Econometrics using R",

      "proj.kicker": "Projects",
      "proj.title": "Things I’ve built",
      "proj.sub":
        "Selected work — from algorithms implemented from scratch to production-grade ML applications.",
      "proj.loading": "Loading projects…",
      "proj.more": "More on GitHub",
      "proj.error": "Projects could not be loaded.",
      "proj.errorLink": "See them on GitHub",

      "skills.kicker": "Skills",
      "skills.title": "Skills & tools",
      "skills.group1": "Tools & Technologies",
      "skills.group2": "ML methods & libraries",

      "contact.kicker": "Contact",
      "contact.title": "Let’s talk",
      "contact.intro":
        "I’m always open to discussing AI, data analytics or interesting collaboration ideas. Whether you have a question or just want to say hi — my inbox is always open.",
      "contact.emailAria": "Send email",
      "contact.linkedinAria": "LinkedIn profile",
      "contact.githubAria": "GitHub profile",
      "contact.formEmail": "Your email",
      "contact.formEmailPh": "your@email.com",
      "contact.formMessage": "Message",
      "contact.formMessagePh": "What would you like to talk about?",
      "contact.submit": "Send message",

      "footer.built": "Hand-built with HTML, CSS & JavaScript",
      toTop: "Back to top",
    },

    de: {
      "meta.title": "Dennis Linnert — KI & Datenanalyse",
      "meta.description":
        "Portfolio von Dennis Linnert — KI- und Datenanalyse-Enthusiast. Projekte aus Machine Learning, Data Engineering und Analytics: GNNs, NLP, Clustering und produktionsreife ML-Anwendungen.",

      skip: "Zum Inhalt springen",
      "nav.primary": "Hauptnavigation",
      "nav.home": "Nach oben",
      "nav.about": "Über mich",
      "nav.experience": "Erfahrung",
      "nav.education": "Ausbildung",
      "nav.projects": "Projekte",
      "nav.skills": "Skills",
      "nav.contact": "Kontakt",
      "nav.menuOpen": "Menü öffnen",
      "nav.menuClose": "Menü schließen",
      "lang.switch": "Auf Englisch umschalten",

      "hero.kicker": "KI & Datenanalyse",
      "hero.aria": "Einleitung",
      "hero.title": "Hi, ich bin Dennis — ich mache aus Daten <em>Entscheidungen</em>.",
      "hero.intro":
        "Mit einem Hintergrund in KI, Ökonometrie, quantitativer Optimierung und vor allem Datenanalyse setze ich moderne Algorithmen gerne auf reale Probleme ein — von den Rohdaten bis zum fertigen Produkt.",
      "hero.availability": "Offen für Kooperationen in KI & Analytics",
      "hero.ctaProjects": "Projekte ansehen",
      "hero.ctaContact": "Kontakt aufnehmen",

      "marquee.label": "Tools und Technologien, mit denen ich arbeite",

      "about.kicker": "Über mich",
      "about.title": "Ein bisschen über mich",
      "about.p1":
        "Ich bin Dennis, ein KI- und Datenanalyse-Enthusiast mit einem Hintergrund in <strong>künstlicher Intelligenz</strong>, <strong>Ökonometrie</strong> und <strong>quantitativer Optimierung</strong>. Ich mag den gesamten Weg eines Datenprodukts: die Frage verstehen, unordentliche Daten erkunden, Modelle bauen und bewerten und am Ende etwas ausliefern, das tatsächlich genutzt wird.",
      "about.p2":
        "Melde dich gerne für eine Zusammenarbeit rund um KI und Analytics — oder wenn du einfach über Daten sprechen möchtest.",
      "about.focusLabel": "Schwerpunkte",
      "about.focus1": "Deep Learning",
      "about.focus2": "Data Engineering",
      "about.focus3": "MLOps",
      "about.focus4": "Analytics & BI",
      "about.focus5": "Ökonometrie",
      "about.currentLabel": "Aktuell",
      "about.currentAria": "Aktuelle Position",
      "about.currentRole": "Data Analyst",
      "about.currentCompany": "Netze BW GmbH",
      "about.currentText":
        "Arbeit in Datenanalyse und -engineering — Databricks, SQL, Power BI und Python für Dashboards, Pipelines und operationalisierte ML-Modelle.",

      "exp.kicker": "Erfahrung",
      "exp.title": "Wo ich gearbeitet habe",
      "exp.job1.date": "September 2025 — heute",
      "exp.job1.role": "Data Analyst",
      "exp.job1.text":
        "Schwerpunkt auf Datenanalyse und -engineering — vor allem mit Databricks, SQL, Power BI und Python, um Dashboards und Pipelines zu bauen und zu optimieren sowie ML-Algorithmen zu operationalisieren.",
      "exp.job2.date": "Februar 2025 — August 2025",
      "exp.job2.role":
        "Masterarbeit: Graph Neural Networks zur Vorhersage molekularer Eigenschaften",
      "exp.job2.text":
        "Entwicklung einer Graph-Neural-Network-Architektur zur Vorhersage quantenchemischer Eigenschaften von Molekülen.",
      "exp.job3.date": "Oktober 2023 — Januar 2025",
      "exp.job3.role": "Werkstudent, HR Analytics",
      "exp.job3.text":
        "Schwerpunkt auf Reporting und Analytics, Identifikation und Umsetzung von KI-Anwendungsfällen.",
      "exp.job4.date": "September 2022 — September 2023",
      "exp.job4.role": "Spezialist, HR Analytics",
      "exp.job4.text":
        "Vollzeit-HR-Analyst: Berichte, Dashboards und KPIs, Automatisierung der Datenverarbeitung, statistische und prädiktive Analysen sowie Einführung einer Power-BI-Architektur in der Abteilung.",

      "edu.kicker": "Ausbildung",
      "edu.title": "Ausbildung",
      "edu.m1.date": "Sept. 2023 — Aug. 2025",
      "edu.m1.degree": "Master of Science, Artificial Intelligence & Data Analytics",
      "edu.m1.d1": "Abschlussnote: <strong>1,1</strong>",
      "edu.m1.d2": "Schwerpunkte: Big Data & KI, Deep Learning & NLP",
      "edu.m1.d3":
        "Thesis: Deep Learning auf quantenchemischen Simulationsdaten zur Vorhersage der Löslichkeit (Note 1,0)",
      "edu.b1.date": "Sept. 2018 — Juli 2022",
      "edu.b1.degree": "Bachelor of Science, Volkswirtschaftslehre",
      "edu.b1.d1": "Abschlussnote: <strong>1,7</strong>",
      "edu.b1.d2": "Thesis: Anwendung der Paneldatenanalyse in der Ökonometrie mit R",

      "proj.kicker": "Projekte",
      "proj.title": "Was ich gebaut habe",
      "proj.sub":
        "Ausgewählte Arbeiten — von selbst implementierten Algorithmen bis zu produktionsreifen ML-Anwendungen.",
      "proj.loading": "Projekte werden geladen …",
      "proj.more": "Mehr auf GitHub",
      "proj.error": "Projekte konnten nicht geladen werden.",
      "proj.errorLink": "Auf GitHub ansehen",

      "skills.kicker": "Skills",
      "skills.title": "Skills & Tools",
      "skills.group1": "Tools & Technologien",
      "skills.group2": "ML-Methoden & Bibliotheken",

      "contact.kicker": "Kontakt",
      "contact.title": "Lass uns reden",
      "contact.intro":
        "Ich freue mich immer über Austausch zu KI, Datenanalyse oder spannenden Ideen für eine Zusammenarbeit. Ob Frage oder einfach ein Hallo — mein Postfach ist offen.",
      "contact.emailAria": "E-Mail schreiben",
      "contact.linkedinAria": "LinkedIn-Profil",
      "contact.githubAria": "GitHub-Profil",
      "contact.formEmail": "Deine E-Mail",
      "contact.formEmailPh": "deine@email.com",
      "contact.formMessage": "Nachricht",
      "contact.formMessagePh": "Worüber möchtest du sprechen?",
      "contact.submit": "Nachricht senden",

      "footer.built": "Handgebaut mit HTML, CSS & JavaScript",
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
