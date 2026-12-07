#!/usr/bin/env node
/**
 * publish-portfolio.mjs — sync selected local/GitHub projects onto the portfolio site.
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
 *   node scripts/publish-portfolio.mjs --add <github-url|owner/repo|repo>
 *   node scripts/publish-portfolio.mjs --dry-run   validate + show what would change
 *   node scripts/publish-portfolio.mjs              update data/projects.json
 *   node scripts/publish-portfolio.mjs --push       verify + update + commit + push to main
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

const log = (msg) => console.log(msg);
const warn = (msg) => console.warn("  \u26a0 " + msg);
const fail = (msg) => {
  console.error("\u2717 " + msg);
  process.exit(1);
};

const DEFAULT_GITHUB_OWNER = "dennisl-de";
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registryPath = join(repoRoot, "featured-projects.json");
const dataPath = join(repoRoot, "data", "projects.json");
const verifyScriptPath = join(repoRoot, "scripts", "verify-site.mjs");
/** Repo lives in <workspace>/active/MyProfile. Check both active/ and workspace root. */
const activeDir = resolve(repoRoot, "..");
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

function relative(p) {
  return p.startsWith(repoRoot) ? p.slice(repoRoot.length + 1).replace(/\\/g, "/") : p;
}

/* ---------- Parse CLI arguments ---------- */
const rawArgs = process.argv.slice(2);
if (rawArgs.includes("--help") || rawArgs.includes("-h")) {
  console.log(
    [
      "Usage:",
      "  node scripts/publish-portfolio.mjs --add <github-url|owner/repo|repo>",
      "  node scripts/publish-portfolio.mjs [--dry-run] [--push]",
    ].join("\n")
  );
  process.exit(0);
}

let dryRun = false;
let doPush = false;
let addTarget = null;

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === "--dry-run") {
    dryRun = true;
  } else if (arg === "--push") {
    doPush = true;
  } else if (arg === "--add") {
    const next = rawArgs[i + 1];
    if (!next || next.startsWith("--")) {
      fail("--add requires a GitHub URL, owner/repo, or repo name.");
    }
    addTarget = next;
    i++;
  } else {
    fail(`Unknown option: ${arg} (see --help)`);
  }
}

if (dryRun && doPush) {
  fail("--dry-run and --push cannot be combined.");
}
if (addTarget && (dryRun || doPush)) {
  fail("--add cannot be combined with --dry-run or --push (scaffold first, review DE copy, then publish).");
}

/* ---------- Helper: scaffold a public GitHub repo into featured-projects.json ---------- */
async function addFromGitHub(input) {
  const cleaned = input.trim().replace(/\.git$/i, "").replace(/\/+$/, "");
  let owner = DEFAULT_GITHUB_OWNER;
  let repoName = "";

  const urlMatch = cleaned.match(/^https?:\/\/github\.com\/([^/\s]+)\/([^/\s]+)$/i);
  if (urlMatch) {
    owner = urlMatch[1];
    repoName = urlMatch[2];
  } else if (cleaned.includes("/")) {
    const parts = cleaned.split("/").filter(Boolean);
    if (parts.length !== 2) fail(`Could not parse GitHub repo: "${input}"`);
    [owner, repoName] = parts;
  } else {
    repoName = cleaned;
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(owner) || !/^[a-zA-Z0-9._-]+$/.test(repoName)) {
    fail(`Invalid GitHub owner/repo: "${owner}/${repoName}"`);
  }

  log(`Fetching metadata for ${owner}/${repoName} from GitHub API...`);
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "MyProfile-Portfolio-Script",
      },
    });
  } catch (err) {
    fail(`Network error contacting GitHub API: ${err.message}`);
  }

  if (res.status === 404) {
    fail(`Repository ${owner}/${repoName} not found or private. Only PUBLIC repos can be added.`);
  }
  if (!res.ok) {
    fail(`GitHub API returned HTTP ${res.status} for ${owner}/${repoName}.`);
  }

  const repo = await res.json();
  if (repo.private) {
    fail(`Repository ${owner}/${repoName} is private. Make it public before featuring it.`);
  }

  if (!existsSync(registryPath)) fail(`Registry not found: ${registryPath}`);
  let currentRegistry;
  try {
    currentRegistry = JSON.parse(readFileSync(registryPath, "utf8"));
  } catch (err) {
    fail(`featured-projects.json is not valid JSON: ${err.message}`);
  }
  if (!Array.isArray(currentRegistry)) {
    fail("featured-projects.json must be a JSON array.");
  }

  const id = repo.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (currentRegistry.some((item) => item && item.id === id)) {
    fail(`An entry with id "${id}" already exists in featured-projects.json.`);
  }

  const prettyTitle = repo.name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  const descEn = (repo.description || "").trim() || `Open-source project: ${prettyTitle}.`;

  const tags = [];
  if (repo.language) tags.push(repo.language);
  if (Array.isArray(repo.topics)) {
    for (const topic of repo.topics) {
      const label = topic.replace(/-/g, " ");
      if (!tags.some((existing) => existing.toLowerCase() === label.toLowerCase())) {
        tags.push(label);
      }
      if (tags.length >= 5) break;
    }
  }

  const links = [
    {
      label: { en: "View Code", de: "Code ansehen" },
      url: repo.html_url,
    },
  ];
  if (typeof repo.homepage === "string" && /^https?:\/\//i.test(repo.homepage.trim())) {
    links.push({
      label: { en: "Live Demo", de: "Live-Demo" },
      url: repo.homepage.trim(),
    });
  }

  const year = String((repo.pushed_at || repo.created_at || new Date().toISOString()).slice(0, 4));
  const entry = {
    id,
    title: {
      en: prettyTitle,
      de: prettyTitle,
    },
    description: {
      en: descEn,
      de: `TODO(DE): ${descEn}`,
    },
    tags,
    year,
    icon: "code",
    links,
  };

  if (existsSync(join(activeDir, repo.name))) {
    entry.folder = repo.name;
  }

  currentRegistry.unshift(entry);
  writeFileSync(registryPath, JSON.stringify(currentRegistry, null, 2) + "\n", "utf8");
  log(`\u2713 Added "${id}" to ${relative(registryPath)}`);
  log("Next steps:");
  log("  1. Replace the TODO(DE) German description in featured-projects.json (and add optional image).");
  log("  2. Run: node scripts/publish-portfolio.mjs --dry-run");
  log("  3. Run: node scripts/publish-portfolio.mjs --push");
  process.exit(0);
}

if (addTarget) {
  await addFromGitHub(addTarget);
}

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
  } else if (/^TODO\(DE\)/i.test(description.de.trim())) {
    errors.push(`${where} (${id || "?"}): replace the placeholder "TODO(DE)" German description before publishing`);
  }

  if (entry.tags !== undefined) {
    if (!Array.isArray(entry.tags) || entry.tags.some((t) => typeof t !== "string" || !t)) {
      errors.push(`${where} (${id}): "tags" must be an array of non-empty strings`);
    } else if (entry.tags.length > 6) {
      warn(`${where} (${id}): more than 6 tags — cards may look crowded`);
    }
  }

  if (entry.year !== undefined && entry.year !== null) {
    if (!/^\d{4}$/.test(String(entry.year))) {
      errors.push(`${where} (${id}): "year" must be a 4-digit year (e.g. "2026")`);
    }
  }

  if (
    entry.craft !== undefined &&
    entry.craft !== null &&
    entry.craft !== "handcoded" &&
    entry.craft !== "ai"
  ) {
    errors.push(`${where} (${id}): "craft" must be "handcoded" or "ai" when specified`);
  }

  if (entry.icon !== undefined && !KNOWN_ICONS.has(entry.icon)) {
    warn(`${where} (${id}): unknown icon "${entry.icon}" — falling back to a generic icon`);
  }

  if (entry.image !== undefined && entry.image !== null) {
    if (typeof entry.image !== "string") {
      errors.push(`${where} (${id}): "image" must be a string (repo-relative path)`);
    } else if (/^https?:\/\//.test(entry.image) || entry.image.startsWith("/")) {
      errors.push(`${where} (${id}): "image" must be a repo-relative path (e.g. "images/projects/x.png")`);
    } else if (!existsSync(join(repoRoot, entry.image))) {
      warn(`${where} (${id}): image "${entry.image}" does not exist in the repo yet`);
    }
  }

  if (entry.folder !== undefined && entry.folder !== null) {
    if (typeof entry.folder !== "string") {
      errors.push(`${where} (${id}): "folder" must be a string (project folder under active/ or workspace root)`);
    } else if (
      !existsSync(join(activeDir, entry.folder)) &&
      !existsSync(join(workspaceRoot, entry.folder))
    ) {
      warn(
        `${where} (${id}): folder "${entry.folder}" not found under ${activeDir} or ${workspaceRoot} (fine if publishing from elsewhere)`
      );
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
  if (entry.year) out.year = String(entry.year);
  if (entry.craft) out.craft = entry.craft;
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
  log("Dry run: no files written. Run without --dry-run to apply, or add --push to deploy.");
  process.exit(0);
}

/* ---------- Write data/projects.json ---------- */
data.featured = registry.map(toSiteEntry);
writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n", "utf8");
log("");
log(`\u2713 Updated ${relative(dataPath)} (${data.featured.length} featured project(s); core untouched)`);

/* ---------- Optional: verify + commit + push ---------- */
if (doPush) {
  if (existsSync(verifyScriptPath)) {
    const verify = spawnSync(process.execPath, [verifyScriptPath], {
      cwd: repoRoot,
      stdio: "inherit",
      windowsHide: true,
    });
    if (verify.status !== 0) {
      fail("Site verification failed — aborting commit & push.");
    }
  }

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
  log("  Check: https://dennisl-de.github.io/MyProfile/");
} else {
  log("Not pushed. Run with --push to commit and deploy, or commit manually.");
}
