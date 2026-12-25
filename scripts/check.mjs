// Dependency-free repo sanity checks — the fast gate CI runs before npm test.
//
//   npm run check
//
// Covers the failure modes npm test cannot see: a syntax error in a browser
// module it never imports (js/app.js shipped one once), a runtime dependency
// sneaking into package.json, and data/manifest drift (missing vocab bundle,
// stale byte size, duplicate ids, a pricing row without a source).
// No network, no installs, no files written.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const check = (ok, label, extra = "") => {
  if (!ok) failed++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${extra ? "  " + extra : ""}`);
};
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const unique = (ids) => new Set(ids).size === ids.length;

// ---- syntax: every JS file we ship or run --------------------------------
const jsFiles = [];
for (const dir of ["js", "electron", "tests", "scripts"]) {
  for (const name of fs.readdirSync(path.join(ROOT, dir)).sort()) {
    if (/\.(?:js|mjs|cjs)$/.test(name)) jsFiles.push(path.join(dir, name));
  }
}
const syntaxErrors = [];
for (const rel of jsFiles) {
  const r = spawnSync(process.execPath, ["--check", path.join(ROOT, rel)], { encoding: "utf8" });
  if (r.status !== 0) syntaxErrors.push(`${rel}: ${(r.stderr || "").split("\n").find((l) => l.includes("Error")) || "syntax error"}`);
}
check(syntaxErrors.length === 0, `syntax: ${jsFiles.length} JS files parse`, syntaxErrors.join("; "));

// ---- the zero-runtime-dependency promise ----------------------------------
const pkg = readJSON("package.json");
check(!pkg.dependencies || Object.keys(pkg.dependencies).length === 0,
  "package.json has zero runtime dependencies",
  pkg.dependencies ? Object.keys(pkg.dependencies).join(", ") : "devDependencies only (browser test)");

// ---- tokenizer manifest vs files on disk ----------------------------------
const models = readJSON("data/models.json").models;
check(Array.isArray(models) && models.length > 0 && unique(models.map((m) => m.id)),
  `data/models.json: ${models?.length ?? 0} models, unique ids`);
for (const m of models ?? []) {
  const bundle = path.join(ROOT, m.file);
  const okSize = fs.existsSync(bundle) && fs.statSync(bundle).size === m.bytes;
  const okRef = fs.existsSync(path.join(ROOT, "tests/testdata/refs", `${m.id}.json`));
  check(okSize && okRef, `  ${m.id}: bundle present at manifest size, reference corpus present`,
    okSize ? "" : `${m.file} missing or size != ${m.bytes}`);
}
const modelIds = new Set((models ?? []).map((m) => m.id));

// ---- pricing + recipes shape ----------------------------------------------
const pricing = readJSON("data/pricing.json");
const priceRows = pricing.models ?? [];
check(priceRows.length > 0 && unique(priceRows.map((m) => m.id)),
  `data/pricing.json: ${priceRows.length} models, unique ids`);
const badPrice = priceRows.filter((m) =>
  !(m.input >= 0) || !(m.output >= 0) ||
  !/^https:\/\//.test(m.source ?? "") ||
  Number.isNaN(Date.parse(m.checked ?? "")) ||
  (m.tokenizer !== null && m.tokenizer !== undefined && !modelIds.has(m.tokenizer)));
check(badPrice.length === 0,
  "  every pricing row: numeric prices, https source, checked date, known tokenizer or null",
  badPrice.map((m) => m.id).join(", "));

const recipes = readJSON("data/recipes.json");
const tierIds = new Set((recipes.tiers ?? []).map((t) => t.id));
const recipeRows = recipes.recipes ?? [];
check(recipeRows.length > 0 && unique(recipeRows.map((r) => r.id)) &&
  recipeRows.every((r) => tierIds.has(r.hardware)),
  `data/recipes.json: ${recipeRows.length} recipes, unique ids, hardware tier exists`);

// ---- local references from the page and the README resolve -----------------
const refs = new Set();
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (!/^(?:https?:|data:|#|mailto:)/.test(ref)) refs.add(ref.split("#")[0]);
}
const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
for (const [, ref] of readme.matchAll(/<img src="([^"]+)"/g)) {
  if (!/^https?:/.test(ref)) refs.add(ref);
}
const missing = [...refs].filter((ref) => ref && !fs.existsSync(path.join(ROOT, ref)));
check(missing.length === 0, `local references resolve (${refs.size} checked)`, missing.join(", "));

console.log("");
if (failed) {
  console.log(`✗ ${failed} check(s) failed`);
  process.exit(1);
}
console.log("✓ repo checks pass");
