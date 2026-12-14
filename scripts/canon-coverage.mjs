// Pattern coverage: does each app use the shared shape for a shape it already has?
//
//   node scripts/canon-coverage.mjs            # every app in the ledger
//   node scripts/canon-coverage.mjs --json
//   node scripts/canon-coverage.mjs --app ~/Repos/messer-frame
//
// `ui-census.mjs` answers "is this a private copy of a block?". This answers the next question, the
// one behind "the sheet in Frame is so different": an app can use the right atoms and still build the
// *arrangement* by hand. Coverage is report-only (the ratchet), and it is the number the dive and the
// propagation job read: the estate is on the patterns when every app here lists nothing.
//
// A shape is only checked when the app has it — an app with no settings route owes no settings page.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readApps } from "./lib/apps.mjs";
import { loadCanon, censusApp } from "./lib/ui-census.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOME = process.env.HOME ?? "";
const args = process.argv.slice(2);
const flag = (n, d = "") => {
  const i = args.indexOf(`--${n}`);
  return i > -1 ? args[i + 1] : d;
};
const JSON_OUT = args.includes("--json");
const ONLY = flag("app");
const expand = (p) => p.replace(/^~/, HOME);

const SKIP = new Set(["node_modules", ".git", "dist", "build", "out", ".next", ".astro", "vendor", "coverage", "__pycache__"]);
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || /^dist-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx|jsx)$/.test(e.name) && !/\.(test|spec|stories)\./.test(e.name)) out.push(p);
  }
  return out;
}

const uses = (files, dir, name) =>
  files.some((f) => new RegExp(`components/(ui/)?${name}["']`).test(fs.readFileSync(f, "utf8")));

function coverageOf(app) {
  const dir = expand(app.path ?? "");
  if (!fs.existsSync(dir)) return { id: app.id, missing: true, gaps: [] };
  const files = walk(dir);
  const canon = loadCanon(ROOT);
  const census = censusApp(dir, canon);
  const gaps = [];
  const src = files.map((f) => ({ file: path.relative(dir, f), text: fs.readFileSync(f, "utf8") }));

  // settings page: the app has the route, so it owes the block (census already names hand-built ones).
  const hasSettings = src.some((s) => /(^|\/)(settings|preferences)\.(tsx|jsx)$/.test(s.file) && /(pages|routes|app)\//.test(s.file));
  if (hasSettings && !uses(files, dir, "settings-page")) {
    gaps.push({ shape: "settings-page", why: "the app has a settings route but not the block" });
  }

  // detail panel: any hand-composed overlay atom (census `solo`).
  for (const s of census.solo) {
    gaps.push({ shape: s.block, why: `${s.file} composes the ${s.atom} atom` });
  }

  // stats: two or more stats without the strip.
  const statCount = src.reduce((n, s) => n + (s.text.match(/<Stat\b/g) ?? []).length, 0);
  if (statCount >= 2 && !uses(files, dir, "stat-strip")) {
    gaps.push({ shape: "stat-strip", why: `${statCount} <Stat> without the strip` });
  }

  // header gear: an app that links to /settings from its chrome but does not use the cluster.
  const chromeSettings = src.some((s) => /(shell|chrome|nav|header)\.(tsx|jsx)$/.test(s.file) && /(to|href)=["']\/settings["']/.test(s.text));
  if (chromeSettings && !uses(files, dir, "header-actions")) {
    gaps.push({ shape: "header-actions", why: "the shell draws its own settings control" });
  }

  return { id: app.id, display: app.display ?? app.id, settings: hasSettings, stats: statCount, gaps };
}

const ledger = readApps();
const targets = ONLY ? [{ id: path.basename(expand(ONLY)), path: ONLY }] : ledger.apps;
const rows = targets.map(coverageOf);
const byShape = {};
for (const r of rows) for (const g of r.gaps) byShape[g.shape] = (byShape[g.shape] ?? 0) + 1;
const total = rows.reduce((n, r) => n + r.gaps.length, 0);

if (JSON_OUT) {
  console.log(JSON.stringify({ at: new Date().toISOString(), bare: !ledger.ledger, total, byShape, apps: rows }, null, 2));
  process.exit(0);
}

console.log(`canon-coverage  ${rows.filter((r) => !r.missing).length} app(s) · ${total} uncovered shape(s)`);
for (const [shape, n] of Object.entries(byShape).sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(n).padStart(2)} × ${shape}`);
}
for (const r of rows) {
  if (!r.gaps.length) continue;
  console.log(`  ${r.id}`);
  for (const g of r.gaps) console.log(`    · ${g.shape}: ${g.why}`);
}
if (!ledger.ledger) console.log("  (no estate ledger on this machine — nothing scanned)");
