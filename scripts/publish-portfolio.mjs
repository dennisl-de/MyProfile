#!/usr/bin/env node
/**
 * publish-portfolio.mjs — sync selected local projects onto the portfolio site.
 *
 * Reads `featured-projects.json` (the curated registry at the repo root),
 * validates every entry, merges them into `data/projects.json` (section
 * `featured`; the `core` section is never touched), and optionally commits
 * and pushes — GitHub Pages deploys automatically from `main`.
 *
 * Card text is bilingual: `title`, `description` and `links[].label` must be
 * `{ "en": "...", "de": "..." }` objects so both site languages render.
 *
 * Usage:
 *   node scripts/publish-portfolio.mjs --dry-run   validate + show what would change
 *   node scripts/publish-portfolio.mjs              update data/projects.json
 *   node scripts/publish-portfolio.mjs --push       update + commit + push to main
 *
 * Safety rules:
 *   - `core` projects in data/projects.json are never modified.
 *   - Nothing outside this repo is written; other repos are never pushed.
 *   - Repo visibility is never changed here. Only link to repos that are
 *     (or will be made) public — the site is public.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registryPath = join(repoRoot, "featured-projects.json");
const dataPath = join(repoRoot, "data", "projects.json");
/** Local workspace root: <repo>/../.. is opencode_projects/ (repo lives in website_github/MyProfile). */
const workspaceRoot = resolve(repoRoot, "..", "..");

const KNOWN_ICONS = new Set([
  "layers", "message", "graduation", "shield", "app", "code", "database", "sparkles", "box",
]);

/** Card text must provide both site languages. */
const isI18nText = (value) =>
  Boolean(value) &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  typeof value.en === "string" &&
  value.en.trim().length > 0 &&
  typeof value.de === "string" &&
  value.de.trim().length > 0;

const args = new Set(process.argv.slice(2));
if (args.has("--help") || args.has("-h")) {
  console.log("Usage: node scripts/publish-portfolio.mjs [--dry-run] [--push]");
  process.exit(0);
}
const dryRun = args.has("--dry-run");
const doPush = args.has("--push");
if (dryRun && doPush) {
  fail("--dry-run and --push cannot be combined.");
}
for (const unknown of args) {
  if (!["--dry-run", "--push"].includes(unknown)) {
    fail(`Unknown option: ${unknown} (see --help)`);
  }
}

const log = (msg) => console.log(msg);
const warn = (msg) => console.warn("  \u26a0 " + msg);
const fail = (msg) => {
  console.error("\u2717 " + msg);
  process.exit(1);
};

/* ---------- Load + validate registry ---------- */
if (!existsSync(registryPath)) fail(`Registry not found: ${registryPath}`);

let registry;
try {
  registry = JSON.parse(readFileSync(registryPath, "utf8"));
} catch (err) {
  fail(`featured-projects.json is not valid JSON: ${err.message}`);
}
if (!Array.isArray(registry)) {
  fail("featured-projects.json must be a JSON array of project entries.");
}

log(`Registry: ${registry.length} featured project(s)`);

const errors = [];
const seenIds = new Set();

registry.forEach((entry, i) => {
  const where = `entry #${i + 1}`;
  if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
    errors.push(`${where}: must be an object`);
    return;
  }
  const { id, title, description } = entry;

  if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    errors.push(`${where}: "id" is required and must be a lowercase slug (a-z, 0-9, -)`);
  } else if (seenIds.has(id)) {
    errors.push(`${where}: duplicate id "${id}"`);
  } else {
    seenIds.add(id);
  }

  if (!isI18nText(title)) {
    errors.push(
      `${where} (${id || "?"}): "title" must be an object with non-empty "en" and "de" strings`
    );
  }
  if (!isI18nText(description)) {
    errors.push(
      `${where} (${id || "?"}): "description" must be an object with non-empty "en" and "de" strings`
    );
  }

  if (entry.tags !== undefined) {
    if (!Array.isArray(entry.tags) || entry.tags.some((t) => typeof t !== "string" || !t)) {
      errors.push(`${where} (${id}): "tags" must be an array of non-empty strings`);
    } else if (entry.tags.length > 6) {
      warn(`${where} (${id}): more than 6 tags — cards may look crowded`);
    }
  }

  if (entry.icon !== undefined && !KNOWN_ICONS.has(entry.icon)) {
    warn(`${where} (${id}): unknown icon "${entry.icon}" — falling back to a generic icon`);
  }

  if (entry.image !== undefined && entry.image !== null) {
    if (typeof entry.image !== "string") {
      errors.push(`${where} (${id}): "image" must be a string (repo-relative path)`);
    } else if (/^https?:\/\//.test(entry.image)) {
      warn(`${where} (${id}): "image" should be a repo-relative path (e.g. "images/projects/x.png"), not a URL`);
    } else if (!existsSync(join(repoRoot, entry.image))) {
      warn(`${where} (${id}): image "${entry.image}" does not exist in the repo yet`);
    }
  }

  if (entry.folder !== undefined && entry.folder !== null) {
    if (typeof entry.folder !== "string") {
      errors.push(`${where} (${id}): "folder" must be a string (name under the local workspace root)`);
    } else if (!existsSync(join(workspaceRoot, entry.folder))) {
      warn(`${where} (${id}): folder "${entry.folder}" not found under ${workspaceRoot} (fine if publishing from elsewhere)`);
    }
  }

  if (entry.links !== undefined) {
    if (!Array.isArray(entry.links)) {
      errors.push(`${where} (${id}): "links" must be an array of { label, url }`);
    } else {
      entry.links.forEach((l, j) => {
        if (!l || typeof l !== "object" || !isI18nText(l.label) || !l.url || !/^https?:\/\//.test(l.url)) {
          errors.push(
            `${where} (${id}): links[${j}] must have an i18n "label" ({ en, de }) and an http(s) "url"`
          );
        }
      });
      const hasRepoLink = (entry.links || []).some((l) => /github\.com/.test(l.url || ""));
      if (hasRepoLink) {
        warn(`${where} (${id}): links to github.com — make sure the target repo is PUBLIC (this site is public)`);
      }
    }
  }
});

if (errors.length) {
  console.error("");
  errors.forEach((e) => console.error("  \u2717 " + e));
  fail(`${errors.length} validation error(s) in featured-projects.json — nothing written.`);
}
log("Validation: OK");

/* ---------- Build the featured section for the site ---------- */
const toSiteEntry = (entry) => {
  const out = {
    id: entry.id,
    title: entry.title,
    description: entry.description,
  };
  if (Array.isArray(entry.tags) && entry.tags.length) out.tags = entry.tags;
  if (entry.icon) out.icon = entry.icon;
  if (entry.image) out.image = entry.image;
  if (Array.isArray(entry.links) && entry.links.length) out.links = entry.links;
  return out;
};

let data;
try {
  data = JSON.parse(readFileSync(dataPath, "utf8"));
} catch (err) {
  fail(`data/projects.json is not valid JSON: ${err.message}`);
}
if (!Array.isArray(data.core)) fail('data/projects.json must contain a "core" array — aborting.');

const currentIds = (Array.isArray(data.featured) ? data.featured : []).map((p) => p.id);
const nextIds = registry.map((p) => p.id);
const added = nextIds.filter((id) => !currentIds.includes(id));
const removed = currentIds.filter((id) => !nextIds.includes(id));
const kept = nextIds.filter((id) => currentIds.includes(id));

log("");
log(`Diff vs current site:  +${added.length} added  −${removed.length} removed  ${kept.length} unchanged`);
added.forEach((id) => log(`  + ${id}`));
removed.forEach((id) => log(`  − ${id}`));

const changed =
  added.length > 0 ||
  removed.length > 0 ||
  JSON.stringify(data.featured || []) !== JSON.stringify(registry.map(toSiteEntry));

if (!changed) {
  log("");
  log("Nothing to update — data/projects.json already matches the registry.");
  process.exit(0);
}

if (dryRun) {
  log("");
  log("Dry run: no files written. Run without --dry-run to apply" + (doPush ? "" : ", add --push to deploy."));
  process.exit(0);
}

/* ---------- Write data/projects.json ---------- */
data.featured = registry.map(toSiteEntry);
writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n", "utf8");
log("");
log(`\u2713 Updated ${relative(dataPath)} (${data.featured.length} featured project(s); core untouched)`);

/* ---------- Optional: commit + push ---------- */
if (doPush) {
  const git = (gitArgs) => {
    const res = spawnSync("git", gitArgs, { cwd: repoRoot, encoding: "utf8", windowsHide: true });
    if (res.status !== 0) {
      fail(`git ${gitArgs.join(" ")} failed:\n${(res.stderr || res.stdout || "").trim()}`);
    }
    return (res.stdout || "").trim();
  };

  git(["add", "featured-projects.json", "data/projects.json"]);
  const staged = spawnSync("git", ["diff", "--cached", "--quiet"], { cwd: repoRoot, windowsHide: true });
  if (staged.status === 0) {
    log("Nothing staged — no commit created.");
    process.exit(0);
  }
  git(["commit", "-m", "feat: update featured portfolio projects"]);
  git(["push"]);
  log("\u2713 Pushed to main — GitHub Pages will rebuild automatically (usually < 1 min).");
  log("  Check: https://dennis9699.github.io/MyProfile/");
} else {
  log("Not pushed. Run with --push to commit and deploy, or commit manually.");
}

function relative(p) {
  return p.startsWith(repoRoot) ? p.slice(repoRoot.length + 1).replace(/\\/g, "/") : p;
}
