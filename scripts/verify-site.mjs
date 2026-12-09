#!/usr/bin/env node
/**
 * verify-site.mjs — zero-dependency automated verification suite for MyProfile.
 *
 * Checks JS syntax, EN/DE i18n parity & coverage, self-hosted font integrity,
 * case-sensitive relative asset paths (for GitHub Pages /MyProfile/),
 * projects.json schema, A11y/LCP invariants, and WCAG AA color contrast.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
let passed = 0;

const check = (name, fn) => {
  try {
    fn();
    passed++;
    console.log(`  \u2713 ${name}`);
  } catch (err) {
    failures.push({ name, message: err.message });
    console.error(`  \u2717 ${name}: ${err.message}`);
  }
};

const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

/** Exact case-sensitive file existence check (matches Linux GitHub Pages). */
const existsExactCase = (relPath) => {
  const parts = relPath.replace(/\\/g, "/").split("/").filter(Boolean);
  let cur = repoRoot;
  for (const part of parts) {
    if (!existsSync(cur)) return false;
    const entries = readdirSync(cur);
    if (!entries.includes(part)) return false;
    cur = join(cur, part);
  }
  return existsSync(cur);
};

const html = readFileSync(join(repoRoot, "index.html"), "utf8");
const css = readFileSync(join(repoRoot, "css", "styles.css"), "utf8");
const i18nSrc = readFileSync(join(repoRoot, "js", "i18n.js"), "utf8");
const mainSrc = readFileSync(join(repoRoot, "js", "main.js"), "utf8");

console.log("Running MyProfile verification suite...\n");

/* 1. JS Syntax */
check("JS syntax check (js/*.js, scripts/*.mjs)", () => {
  const files = [
    "js/i18n.js",
    "js/scene3d.js",
    "js/main.js",
    "scripts/publish-portfolio.mjs",
    "scripts/verify-site.mjs",
  ];
  for (const f of files) {
    const res = spawnSync(process.execPath, ["--check", join(repoRoot, f)], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert(res.status === 0, `${f} failed syntax check: ${(res.stderr || "").trim()}`);
  }
});

/* 2. i18n parity & coverage */
check("i18n EN/DE key parity and full template coverage", () => {
  const dictMatch = i18nSrc.match(/const dict = (\{[\s\S]*?\n  \});/);
  assert(dictMatch, "Could not locate dict object in js/i18n.js");
  const dict = Function("return " + dictMatch[1])();
  const enKeys = new Set(Object.keys(dict.en));
  const deKeys = new Set(Object.keys(dict.de));

  const onlyEn = [...enKeys].filter((k) => !deKeys.has(k));
  const onlyDe = [...deKeys].filter((k) => !enKeys.has(k));
  assert(onlyEn.length === 0, `Keys missing in DE: ${onlyEn.join(", ")}`);
  assert(onlyDe.length === 0, `Keys missing in EN: ${onlyDe.join(", ")}`);

  const used = new Set(["meta.title", "meta.description"]);
  for (const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) used.add(m[1]);
  for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of m[1].split(",")) used.add(pair.split(":")[1].trim());
  }
  for (const m of mainSrc.matchAll(/\bt\("([^"]+)"\)/g)) used.add(m[1]);
  for (const m of mainSrc.matchAll(/setFormStatus\("[^"]+",\s*"([^"]+)"\)/g)) used.add(m[1]);

  const missingEn = [...used].filter((k) => !enKeys.has(k));
  const missingDe = [...used].filter((k) => !deKeys.has(k));
  const unused = [...enKeys].filter((k) => !used.has(k));

  assert(missingEn.length === 0, `Used keys missing in EN: ${missingEn.join(", ")}`);
  assert(missingDe.length === 0, `Used keys missing in DE: ${missingDe.join(", ")}`);
  assert(unused.length === 0, `Unused i18n keys: ${unused.join(", ")}`);
});

/* 3. Self-hosted fonts */
check("Self-hosted fonts only (zero Google Fonts requests, all woff2 files present)", () => {
  assert(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html), "External Google Fonts link found in index.html");
  assert(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(css), "External Google Fonts URL found in css/styles.css");

  const fontUrls = [...css.matchAll(/src:\s*url\("([^"]+\.woff2)"\)/g)].map((m) => m[1]);
  assert(fontUrls.length >= 6, `Expected >= 6 local @font-face woff2 files, found ${fontUrls.length}`);
  for (const url of fontUrls) {
    assert(!url.startsWith("/"), `Root-absolute font URL not allowed: ${url}`);
    const resolved = posix.normalize(posix.join("css", url));
    assert(existsExactCase(resolved), `Missing font file (case-sensitive): ${resolved}`);
  }
});

/* 4. Relative paths & local assets in index.html */
check("Relative paths & exact-case asset existence in index.html", () => {
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const ref = m[1].trim();
    if (!ref || ref.startsWith("#") || /^(?:https?:|mailto:|data:)/i.test(ref)) continue;
    assert(!ref.startsWith("/"), `Root-absolute path breaks /MyProfile/ subpath: ${ref}`);
    assert(existsExactCase(ref), `Referenced local asset missing (case-sensitive): ${ref}`);
  }
  assert(existsExactCase("images/og-card.png"), "Missing OpenGraph card: images/og-card.png");
  assert(
    html.includes('property="og:image" content="https://dennisl-de.github.io/MyProfile/images/og-card.png"'),
    "og:image meta tag missing or mismatched"
  );
});

/* 5. projects.json & featured-projects.json */
check("projects.json & featured-projects.json schema and assets", () => {
  const projects = JSON.parse(readFileSync(join(repoRoot, "data", "projects.json"), "utf8"));
  const featuredReg = JSON.parse(readFileSync(join(repoRoot, "featured-projects.json"), "utf8"));
  assert(Array.isArray(projects.core) && projects.core.length > 0, "data/projects.json core must be a non-empty array");
  assert(Array.isArray(projects.featured), "data/projects.json featured must be an array");
  assert(Array.isArray(featuredReg), "featured-projects.json must be an array");

  for (const group of [projects.core, projects.featured]) {
    for (const p of group) {
      assert(p.id && p.title?.en && p.title?.de && p.description?.en && p.description?.de, `Incomplete bilingual card: ${p.id}`);
      if (p.image) {
        assert(!p.image.startsWith("/") && !/^https?:\/\//i.test(p.image), `Project image must be relative: ${p.image}`);
        assert(existsExactCase(p.image), `Missing project image (case-sensitive): ${p.image}`);
      }
      for (const l of p.links || []) {
        assert(/^https?:\/\//i.test(l.url || ""), `Invalid link URL in ${p.id}: ${l.url}`);
        assert(l.label?.en && l.label?.de, `Incomplete link label in ${p.id}`);
      }
    }
  }
});

/* 6. A11y, LCP & Hard-Rule Invariants */
check("A11y, Hero LCP & hard-rule invariants", () => {
  const heroMatch = html.match(/<section class="hero"[\s\S]*?<\/section>/);
  assert(heroMatch, "Hero section not found");
  assert(!heroMatch[0].includes("data-reveal"), "Hero elements must not use data-reveal (delays LCP)");

  assert(html.includes('class="nav-logo" href="#top">Dennis Linnert'), ".nav-logo should not override visible name with aria-label");
  assert(html.includes('id="nav-toggle"') && /id="nav-toggle"[^>]*aria-label="/.test(html), "#nav-toggle missing static aria-label");
  assert(html.includes('id="to-top"') && /id="to-top"[^>]*aria-label="/.test(html), "#to-top missing static aria-label");
  assert(/\.to-top\s*\{[\s\S]*?visibility:\s*hidden;/.test(css), ".to-top must use visibility: hidden when invisible");
  assert(/\.js\s+\[data-reveal\]/.test(css), "[data-reveal] must be scoped behind .js for no-JS resilience");

  assert(html.includes('action="https://formspree.io/f/mrbzpvyq"'), "Formspree endpoint missing or changed");
  assert(html.includes('data-goatcounter="https://dennis9699.goatcounter.com/count"'), "GoatCounter analytics missing or changed");
  assert(!html.includes("\u2014"), "Em-dash (—) found in index.html");
  assert(!i18nSrc.includes("\u2014"), "Em-dash (—) found in js/i18n.js");
  assert(!readFileSync(join(repoRoot, "data", "projects.json"), "utf8").includes("\u2014"), "Em-dash (—) found in data/projects.json");
  for (const m of html.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)) {
    assert(!/&amp;|&(?![a-z#0-9]+;)/i.test(m[1]), `Avoid Fraunces ampersand in heading: ${m[1]}`);
  }
});

/* 7. WCAG AA Contrast Check */
check("WCAG AA text contrast (>= 4.5:1) across CSS color tokens", () => {
  const tokens = {};
  for (const m of css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[m[1]] = m[2].toLowerCase();
  }
  const lum = (hex) => {
    const [r, g, b] = hex.slice(1).match(/../g).map((x) => {
      const v = parseInt(x, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const pairs = [
    ["ink / paper", tokens["ink"], tokens["paper"]],
    ["ink-soft / paper", tokens["ink-soft"], tokens["paper"]],
    ["ink-soft / paper-2", tokens["ink-soft"], tokens["paper-2"]],
    ["ink-soft / card", tokens["ink-soft"], tokens["card"]],
    ["placeholder / paper", tokens["placeholder"], tokens["paper"]],
    ["accent-deep / paper", tokens["accent-deep"], tokens["paper"]],
    ["accent-deep / paper-2", tokens["accent-deep"], tokens["paper-2"]],
    ["accent-deep / card", tokens["accent-deep"], tokens["card"]],
    ["accent-deep / accent-tint", tokens["accent-deep"], tokens["accent-tint"]],
    ["card / accent-deep", tokens["card"], tokens["accent-deep"]],
    ["error-deep / error-tint", tokens["error-deep"], tokens["error-tint"]],
  ];

  for (const [label, fg, bg] of pairs) {
    assert(fg && bg, `Missing color token for ${label}`);
    const cr = ratio(fg, bg);
    assert(cr >= 4.5, `${label} contrast ${cr.toFixed(2)}:1 is below WCAG AA (4.5:1)`);
  }
});

console.log(`\nSummary: ${passed} passed, ${failures.length} failed.`);
if (failures.length > 0) process.exit(1);
