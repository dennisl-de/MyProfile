# Dennis Linnert | Portfolio

Live at **https://dennisl-de.github.io/MyProfile/**

Single-page portfolio (Hero, About, Experience, Education, Projects, Skills,
Contact) with a light editorial "paper" design. Plain HTML, CSS, and vanilla JS
with **self-hosted fonts** and **no build step**. Bilingual (EN/DE) via the nav
toggle or `?lang=de` / `?lang=en`. Pushing to `main` deploys via GitHub Pages in
under a minute.

## Quick facts

| What | Where |
| --- | --- |
| Page | `index.html` (+ `css/styles.css`, `js/main.js`) |
| Self-hosted fonts | `fonts/` (`Fraunces`, `Inter`, `JetBrains Mono`) |
| UI translations | `js/i18n.js` (EN/DE dictionary, toggle, language resolution) |
| Project cards | `data/projects.json` rendered client-side (bilingual text) |
| Curated registry | `featured-projects.json` |
| Publish script | `scripts/publish-portfolio.mjs` (`--add`, `--dry-run`, `--push`) |
| Automated checks | `scripts/verify-site.mjs` |
| Agent manual | `AGENTS.md` (read this first if you are an AI agent) |

## Publishing a public GitHub project

```sh
node scripts/publish-portfolio.mjs --add https://github.com/dennisl-de/<repo>
# replace TODO(DE) in featured-projects.json, then:
node scripts/publish-portfolio.mjs --dry-run
node scripts/publish-portfolio.mjs --push
```

## Contact

- **Email**: [dennis.linnert@hotmail.com](mailto:dennis.linnert@hotmail.com)
- **LinkedIn**: [Dennis Linnert](https://www.linkedin.com/in/dennis-linnert-7a99b620b/)
- **GitHub**: [dennisl-de](https://github.com/dennisl-de)
