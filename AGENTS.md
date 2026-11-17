# AGENTS.md — Operating manual for AI agents

This is the repository for Dennis Linnert's portfolio site, live at
**https://dennis9699.github.io/MyProfile/**. Any AI agent (or human) picking up
work here should follow this file. It supersedes chat history.

## What this repo is

- A **single-page portfolio** (About, Experience, Education, Projects, Skills, Contact)
  with a light, editorial "paper" design.
- **Pure static site: HTML + CSS + vanilla JS. No build step, no framework.**
- **Bilingual (English + German)** with an EN/DE toggle. Default is the browser
  language; the choice persists in `localStorage`; `?lang=de` / `?lang=en` work.
- Hosted on **GitHub Pages (legacy build, source = `main` branch, repo root)**.
  Pushing to `main` triggers the deploy (usually < 1 min).
- `.nojekyll` is present — files are served exactly as committed.
- The site lives under the subpath `/MyProfile/` → **always use relative paths**
  (`css/styles.css`, `data/projects.json`, `images/...`). Never root-absolute
  paths (`/css/...`).

## Hard rules

1. **No build step.** Do not introduce bundlers, npm packages, or frameworks.
   The site must stay plain HTML/CSS/JS that GitHub Pages can serve as-is.
2. **Never modify `core` in `data/projects.json`** except on explicit owner
   request — those are the curated legacy projects.
3. **Only selected local projects get published.** A project appears on the
   site only if it is listed in `featured-projects.json` (curated registry).
   Adding an entry is an explicit owner decision ("ausgewählte Projekte").
4. **Never change the visibility of other repos from here**, and never push to
   other repos from here. Links in the registry must point to PUBLIC resources
   — this site is public.
5. **Never commit secrets.** No tokens, API keys or private data.
6. **Do not touch the project folders** (`Clustering_project/`, `NLP_project/`,
   `AI_tutoring_platform/`, `threat_modeling_algorithm_app/`) — they are the
   showcased university/portfolio projects.
7. Formspree form endpoint (`https://formspree.io/f/mrbzpvyq`) and GoatCounter
   analytics (`dennis9699.goatcounter.com`) must be preserved.
8. Content is **bilingual (EN/DE)**. Every user-facing string in the page or in
   `data/projects.json` needs both languages. Keep the toggle, `js/i18n.js`,
   Formspree and GoatCounter working.
9. Commit style: Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
   Work directly on `main`; push after completed work (solo-project policy).

## Repo layout

| Path                       | Purpose                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `index.html`               | The whole page (sections inline, projects rendered by JS)  |
| `css/styles.css`           | Light editorial theme, design tokens at the top (`:root`)   |
| `js/i18n.js`               | EN/DE dictionary, `data-i18n` binding, language resolution  |
| `js/main.js`               | Nav, scroll reveals, marquee, language-aware project cards  |
| `data/projects.json`       | **Source of truth for project cards**: `core` + `featured`, bilingual text |
| `featured-projects.json`  | Curated registry of selected local projects (initially `[]`) |
| `scripts/publish-portfolio.mjs` | Syncs the registry into `data/projects.json`, optional `--push` |
| `images/`                  | Project card images (keep names/case exactly; GitHub Pages is case-sensitive) |
| `AI_tutoring_platform/` etc. | Showcased legacy projects — do not touch                  |

## How project cards work

`js/main.js` fetches `data/projects.json` (relative path) and renders every
card from `core` + `featured` in the active language. Card fields:

```json
{
  "id": "my-project",
  "title": { "en": "My Project", "de": "Mein Projekt" },
  "description": {
    "en": "One or two sentences.",
    "de": "Ein bis zwei Sätze."
  },
  "tags": ["React", "TypeScript"],
  "icon": "app",
  "image": "images/projects/my-project.png",
  "links": [
    {
      "label": { "en": "View Code", "de": "Code ansehen" },
      "url": "https://github.com/Dennis9699/my-project"
    }
  ]
}
```

- `title`, `description` and every `links[].label` are **required in both
  languages** (`{ "en": "...", "de": "..." }`). `tags`, `icon`, `image`, `url`
  and `id` are language-neutral.
- `icon`: one of `layers, message, graduation, shield, app, code, database, sparkles, box`.
- `image`: optional, repo-relative; if it fails to load the card shows the icon instead.
- `links`: only public URLs.

## Languages (EN/DE)

- The EN/DE toggle appears in the nav and footer. It switches all text bound
  with `data-i18n`, rich text with `data-i18n-html`, attributes with
  `data-i18n-attr="placeholder:key,aria-label:key"`, plus `document.title`,
  meta description, `<html lang>` and the project cards.
- Language resolution: `?lang=` query parameter → `localStorage.lang` →
  `navigator.language` (`de*` → German, everything else → English).
- All UI copy lives in the `dict` object in `js/i18n.js` (`en` and `de` keys).
  Add new strings there and bind them in `index.html` — do not duplicate text
  in JS and HTML.
- German is a real translation, not machine filler. Keep tech names
  (PyTorch, Databricks, NumPy, …) untranslated. Grades use `1,1` in German and
  `1.1` in English.
- There is no separate `/de/` page; language switching is client-side.

## Publishing a selected local project (the workflow)

The owner selects projects from the local workspace
(`C:\Users\Dennis\Documents\opencode_projects\`; this repo lives in
`website_github/MyProfile`). To put one on the site:

1. Add an entry to `featured-projects.json` (schema like the card above, plus
   optional `"folder": "project_folder_name"` for validation against the
   workspace):
   ```json
   [
     {
       "id": "my-project",
       "folder": "my_project",
       "title": { "en": "My Project", "de": "Mein Projekt" },
       "description": {
         "en": "What it is and why it is interesting.",
         "de": "Was es ist und warum es interessant ist."
       },
       "tags": ["React", "TypeScript", "PWA"],
       "icon": "app",
       "links": [
         {
           "label": { "en": "View Code", "de": "Code ansehen" },
           "url": "https://github.com/Dennis9699/my-project"
         }
       ]
     }
   ]
   ```
2. Run from the repo root:
   ```sh
   node scripts/publish-portfolio.mjs --dry-run   # validate + diff
   node scripts/publish-portfolio.mjs --push      # update site + commit + push
   ```
3. Verify the live site after ~1 minute.

If an image is wanted, copy it into `images/projects/` first and reference it
via `"image"`. The script never touches `core`, never writes outside this
repo, and never pushes other repos — those are pushed by their own project
workflows.

## Local verification (before pushing)

```sh
node --check js/main.js                      # JS syntax
node --check js/i18n.js                      # i18n syntax
node scripts/publish-portfolio.mjs --dry-run # registry validation
```

Serve the repo with the subpath simulated (e.g. from `website_github/`:
`npx serve` or `python -m http.server`, then open `/MyProfile/`) and check:
all sections render, project cards appear in both languages, the EN/DE toggle
translates the whole page (including form placeholders and project cards),
`?lang=de` works and persists across reloads, mobile menu works at 360–430 px,
no console errors, form action is the Formspree endpoint.

## Definition of done (per task)

- [ ] Site works locally (see verification above), no console errors
- [ ] EN/DE toggle translates every section, project card and form field
- [ ] Relative paths only — no root-absolute links
- [ ] `data/projects.json` valid JSON, all card text present in both languages;
      `core` untouched unless explicitly requested
- [ ] `node scripts/publish-portfolio.mjs --dry-run` passes
- [ ] Committed with a Conventional Commit message and pushed to `main`
- [ ] Live site verified after the Pages rebuild
