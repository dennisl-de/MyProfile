# AGENTS.md — Operating manual for AI agents

This is the repository for Dennis Linnert's portfolio site, live at
**https://dennisl-de.github.io/MyProfile/**. Any AI agent (or human) picking up
work here should follow this file. It supersedes chat history.

## What this repo is

- A **single-page portfolio** (Hero, About + Core Pillars, Experience, Education,
  Projects, Skills, Contact, Privacy dialog) with a light, editorial "paper" design.
- **Pure static site: HTML + CSS + vanilla JS. No build step, no framework.**
- **Self-hosted fonts** (`Fraunces`, `Inter`, `JetBrains Mono` in `fonts/` — no
  external Google Fonts requests).
- **Bilingual (English + German)** with an EN/DE toggle. Default is the browser
  language; the choice persists in `localStorage`; `?lang=de` / `?lang=en` work.
- Hosted on **GitHub Pages (legacy build, source = `main` branch, repo root)**.
  Pushing to `main` triggers the deploy (usually < 1 min).
- `.nojekyll` is present — files are served exactly as committed.
- The site lives under the subpath `/MyProfile/` → **always use relative paths**
  (`css/styles.css`, `fonts/...`, `data/projects.json`, `images/...`). Never
  root-absolute paths (`/css/...`). (Absolute URLs are only for `canonical`,
  `og:url`, `og:image`, `twitter:image`, JSON-LD, and external links.)

## Hard rules

1. **No build step.** Do not introduce bundlers, npm packages, or frameworks.
   The site must stay plain HTML/CSS/JS that GitHub Pages can serve as-is.
2. **Never modify `core` in `data/projects.json`** except on explicit owner
   request — those are the curated pre-AI, hand-coded foundational projects.
3. **Only selected local/GitHub projects get published.** A project appears in
   `featured` only if it is listed in `featured-projects.json` (curated registry).
   Adding an entry is an explicit owner decision ("ausgewählte Projekte").
4. **Never change the visibility of other repos from here**, and never push to
   other repos from here. Links in the registry must point to PUBLIC resources
   — this site is public.
5. **Never commit secrets.** No tokens, API keys or private data.
6. **Do not touch the legacy project folders** (`Clustering_project/`,
   `NLP_project/`, `AI_tutoring_platform/`, `threat_modeling_algorithm_app/`) —
   they are the showcased foundational projects.
7. Formspree form endpoint (`https://formspree.io/f/mrbzpvyq`) and GoatCounter
   analytics (`dennis9699.goatcounter.com`) must be preserved.
8. Content is **bilingual (EN/DE)**. Every user-facing string in the page or in
   `data/projects.json` needs both languages. Keep the toggle, `js/i18n.js`,
   Formspree and GoatCounter working.
9. **Keep fonts self-hosted.** Do not reintroduce external Google Fonts links.
10. Commit style: Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
    Work directly on `main`; push after completed work (solo-project policy).

## Repo layout

| Path                           | Purpose                                                        |
| ------------------------------ | -------------------------------------------------------------- |
| `index.html`                   | The whole page (sections inline, projects rendered by JS)      |
| `css/styles.css`               | Self-hosted `@font-face`, editorial paper theme, tokens (`:root`) |
| `fonts/`                       | Self-hosted `.woff2` subsets (`Fraunces`, `Inter`, `JetBrains Mono`) |
| `js/i18n.js`                   | EN/DE dictionary, `data-i18n` binding, language resolution     |
| `js/main.js`                   | Nav, reveals, project cards + auto-filter, copy-email, Formspree AJAX, privacy dialog |
| `data/projects.json`           | **Source of truth for project cards**: `featured` + `core`, bilingual |
| `featured-projects.json`       | Curated registry of selected GitHub/local projects (`[]` initially) |
| `scripts/publish-portfolio.mjs`| Scaffolds GitHub repos (`--add`), syncs registry into `data/projects.json`, optional `--push` |
| `scripts/verify-site.mjs`      | Automated zero-dependency verification suite                   |
| `images/`                      | `og-card.png` (`1200×630`), `projects/*.svg` diagrams (exact case matters on GitHub Pages) |
| `AI_tutoring_platform/` etc.   | Showcased foundational projects — do not touch                 |

## How project cards work

`js/main.js` fetches `data/projects.json` (relative path) and renders `featured`
first, then `core`, in the active language. When `featured` has at least one
entry, a filter bar (`All` / `Featured Builds` / `Hand-coded · Pre-AI`)
automatically appears above the grid. Card fields:

```json
{
  "id": "my-project",
  "title": { "en": "My Project", "de": "Mein Projekt" },
  "description": {
    "en": "One or two sentences.",
    "de": "Ein bis zwei Sätze."
  },
  "tags": ["React", "TypeScript"],
  "year": "2026",
  "icon": "app",
  "image": "images/projects/my-project.png",
  "links": [
    {
      "label": { "en": "View Code", "de": "Code ansehen" },
      "url": "https://github.com/dennisl-de/my-project"
    }
  ]
}
```

- `title`, `description` and every `links[].label` are **required in both
  languages** (`{ "en": "...", "de": "..." }`). `tags`, `year`, `craft`,
  `icon`, `image`, `url` and `id` are language-neutral.
- `craft`: optional `"handcoded"` marks pre-AI first-principles builds with the
  `Hand-coded · Pre-AI` / `Handcodiert · Ohne KI` badge.
- `icon`: one of `layers, message, graduation, shield, app, code, database, sparkles, box`.
- `image`: optional, repo-relative; if it fails to load the card shows the icon instead.
- `links`: only public `https://` / `http://` URLs.

## Publishing a new GitHub project (the workflow)

This repo lives in `C:\Users\Dennis\Documents\opencode_projects\active\MyProfile`.
To add any public GitHub repository to the site:

1. Scaffold directly from GitHub (or edit `featured-projects.json` manually):
   ```sh
   node scripts/publish-portfolio.mjs --add https://github.com/dennisl-de/my-project
   ```
2. Replace the `TODO(DE)` German description in `featured-projects.json` and
   optionally add a repo-relative screenshot/diagram under `images/projects/`.
3. Validate and deploy:
   ```sh
   node scripts/publish-portfolio.mjs --dry-run   # validate + diff
   node scripts/publish-portfolio.mjs --push      # verify + update + commit + push
   ```
4. Verify the live site after ~1 minute.

The script never touches `core`, never writes outside this repo, refuses private
repos, and runs `scripts/verify-site.mjs` before pushing.

## Local verification (before pushing)

```sh
node scripts/verify-site.mjs                   # full automated suite (syntax, i18n, fonts, assets, a11y, contrast)
node scripts/publish-portfolio.mjs --dry-run   # registry validation
```

Serve the repo with the `/MyProfile/` subpath simulated (e.g. from `active/`:
`npx serve` or `python -m http.server`, then open `/MyProfile/`) and check:
all sections render immediately in the Hero, project cards & SVGs render in both
languages, EN/DE toggle translates the whole page (including form placeholders,
privacy dialog, and project cards), Copy-Email works, `?lang=de` persists,
mobile menu works at 360–430 px, and zero console/network errors occur.

## Definition of done (per task)

- [ ] `node scripts/verify-site.mjs` passes with 0 failures
- [ ] `node scripts/publish-portfolio.mjs --dry-run` passes
- [ ] Visually verified locally (desktop + mobile) with zero console errors
- [ ] EN/DE toggle translates every section, project card, privacy dialog, and form field
- [ ] Relative paths only — no root-absolute links, no external Google Fonts
- [ ] `data/projects.json` valid JSON, bilingual; `core` untouched unless explicitly requested
- [ ] Committed with a Conventional Commit message and pushed to `main`
- [ ] Live site verified after the Pages rebuild
