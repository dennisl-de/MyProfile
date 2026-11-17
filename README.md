# Dennis Linnert — Portfolio

Live at **https://dennis9699.github.io/MyProfile/**

Single-page portfolio (About, Experience, Education, Projects, Skills, Contact)
with a light editorial "paper" design — plain HTML/CSS/vanilla JS, **no build
step**. The site is **bilingual (EN/DE)**; use the nav toggle, or open
`?lang=de` / `?lang=en`. Pushing to `main` deploys via GitHub Pages in under a
minute.

## Quick facts

| What | Where |
| --- | --- |
| Page | `index.html` (+ `css/styles.css`, `js/main.js`) |
| UI translations | `js/i18n.js` (EN/DE dictionary, toggle, language resolution) |
| Project cards | `data/projects.json` → rendered client-side (bilingual text) |
| Curated registry for selected local projects | `featured-projects.json` |
| Publish script | `scripts/publish-portfolio.mjs` |
| Agent manual | `AGENTS.md` (read this first if you are an AI agent) |

Card text (`title`, `description`, `links[].label`) must be
`{ "en": "...", "de": "..." }` objects; `tags`, `icon`, `image` and URLs stay
language-neutral. See `AGENTS.md` for the full schema.

## Publishing a selected local project

```sh
# 1. add the project to featured-projects.json (schema in AGENTS.md)
node scripts/publish-portfolio.mjs --dry-run   # validate + diff
node scripts/publish-portfolio.mjs --push      # update + commit + push → auto-deploy
```

## Contact

- **Email**: [dennis.linnert@hotmail.com](mailto:dennis.linnert@hotmail.com)
- **LinkedIn**: [Dennis Linnert](https://www.linkedin.com/in/dennis-linnert-7a99b620b)
- **GitHub**: [Dennis9699](https://github.com/Dennis9699)
