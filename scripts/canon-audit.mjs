// The canon scorecard: every app in the estate, measured against today's canon.
//
//   node scripts/canon-audit.mjs                 # every app in apps.json, writes ~/Artifacts/messer-ui/
//   node scripts/canon-audit.mjs --json          # stdout only
//   node scripts/canon-audit.mjs --app ~/Repos/messer-frame
//   node scripts/canon-audit.mjs --out <dir>
//
// It answers the one question the per-repo gates cannot: *which projects are behind, and in what way?*
// The dive rotates one app a night; this is the target list that tells the dive what it is looking at
// before it opens a browser, and tells the weekly propagation job what is mechanical.
//
// Three sources, joined on the app id:
//   - the tree (ui-census): canon version, local components, reimplemented blocks, hand-built controls
//   - rotation status: when the app was last dived and what verdict it got
//   - the Warden register: how many open `ui:<app>` fixes the app already carries (a read, never a write)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readApps } from "./lib/apps.mjs";
import { loadCanon, censusApp } from "./lib/ui-census.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name, fallback = "") => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? args[i + 1] : fallback;
};
const JSON_OUT = args.includes("--json");
const ONLY = flag("app");
const OUT = path.resolve(flag("out", path.join(process.env.HOME ?? "", "Artifacts/messer-ui")));
const HOME = process.env.HOME ?? "";
const latest = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;

const expand = (p) => p.replace(/^~/, HOME);

function rotation() {
  const file = path.join(HOME, "Artifacts/rotation/messer-ui-conformance/status.json");
  if (!fs.existsSync(file)) return new Map();
  try {
    const st = JSON.parse(fs.readFileSync(file, "utf8"));
    return new Map((st.units ?? []).map((u) => [u.unit, u]));
  } catch {
    return new Map();
  }
}

async function warden() {
  const out = new Map();
  try {
    const res = await fetch("http://127.0.0.1:8899/api/v1/fixes?status=open&limit=500", {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return out;
    const body = await res.json();
    for (const f of body.fixes ?? body ?? []) {
      const m = /^(?:ui|projects):([^:]+)/.exec(f.key ?? "");
      if (m) out.set(m[1], (out.get(m[1]) ?? 0) + 1);
    }
  } catch {
    /* the register is optional: a scorecard that needs it is a scorecard that fails on a laptop */
  }
  return out;
}

const canon = loadCanon(ROOT);
const rot = rotation();
const fixes = await warden();
const apps = readApps();
const targets = ONLY
  ? [{ id: path.basename(expand(ONLY)), path: ONLY, display: path.basename(expand(ONLY)) }]
  : apps.apps;

const rows = [];
for (const app of targets) {
  const dir = expand(app.path ?? "");
  if (!fs.existsSync(dir)) {
    rows.push({ id: app.id, display: app.display ?? app.id, missing: true });
    continue;
  }
  const c = censusApp(dir, canon);
  const r = rot.get(app.id) ?? null;
  rows.push({
    id: app.id,
    display: app.display ?? app.id,
    path: app.path,
    wip: Boolean(app.wip),
    canon: c.canonVersion,
    stale: c.canonVersion !== latest,
    counts: c.counts,
    locals: c.locals,
    shadows: c.shadows,
    standins: c.standins,
    shapes: c.shapes,
    forks: c.forks,
    native: c.native,
    dive: r ? { date: r.last_dive || null, verdict: r.verdict, next: r.next || "" } : null,
    openFixes: fixes.get(app.id) ?? 0,
  });
}

// Promotion candidates: the registry's backlog, derived from what apps actually built. A name that
// appears in two apps is the canon's own promotion threshold; a block that two apps stand in for is a
// block whose install path is failing.
const localNames = new Map();
const standinItems = new Map();
for (const r of rows.filter((x) => !x.missing)) {
  for (const l of r.locals) {
    const key = l.name.toLowerCase();
    localNames.set(key, [...(localNames.get(key) ?? []), r.id]);
  }
  for (const s of r.standins) {
    standinItems.set(s.item, [...(standinItems.get(s.item) ?? []), `${r.id}:${s.name}`]);
  }
}
const promotion = [
  ...[...localNames].filter(([, a]) => a.length > 1).map(([name, a]) => ({ kind: "local", name, apps: a })),
  ...[...standinItems].filter(([, a]) => a.length > 1).map(([name, a]) => ({ kind: "block", name, apps: a })),
];

const totals = {
  apps: rows.filter((r) => !r.missing).length,
  stale: rows.filter((r) => r.stale).length,
  shadows: rows.reduce((n, r) => n + (r.counts?.shadows ?? 0), 0),
  shadowsUndeclared: rows.reduce((n, r) => n + (r.counts?.shadowsUndeclared ?? 0), 0),
  undeclaredLocals: rows.reduce((n, r) => n + (r.counts?.undeclaredLocals ?? 0), 0),
  standins: rows.reduce((n, r) => n + (r.counts?.standins ?? 0), 0),
  forks: rows.reduce((n, r) => n + (r.counts?.forks ?? 0), 0),
  shapes: rows.reduce((n, r) => n + (r.counts?.shapes ?? 0), 0),
  native: rows.reduce((n, r) => n + (r.counts?.nativeStyled ?? 0), 0),
  neverDived: rows.filter((r) => !r.dive?.date).length,
};

const result = { at: new Date().toISOString(), canon: latest, ledger: apps.ledger, totals, promotion, apps: rows };

if (JSON_OUT) {
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

const dash = (v) => (v === null || v === undefined || v === "" ? "—" : String(v));
const lastDive = (r) => (r.dive?.date ? `${r.dive.date.slice(0, 10)} ${r.dive.verdict}` : "never");

const lines = [
  `# Canon scorecard — ${latest}`,
  "",
  `${totals.apps} apps · ${totals.stale} behind the canon · ${totals.shadows} shadowed blocks · ` +
    `${totals.undeclaredLocals} undeclared locals · ${totals.standins} stand-ins · ${totals.forks} forked blocks · ` +
    `${totals.native} hand-built controls · ${totals.neverDived} never dived`,
  "",
  "| App | Canon | Blocks | Locals | Shadow | Stand-in | Fork | Native | Open fixes | Last dive |",
  "|---|---|---|---|---|---|---|---|---|---|",
  ...[...rows]
    .sort((a, b) => {
      if (a.missing !== b.missing) return a.missing ? 1 : -1;
      const score = (r) => (r.stale ? 3 : 0) + (r.counts?.shadows ?? 0) * 3 + (r.counts?.undeclaredLocals ?? 0) * 2 +
        (r.counts?.standins ?? 0) + (r.counts?.nativeStyled ?? 0) + (r.dive?.last_dive ? 0 : 2);
      return score(b) - score(a);
    })
    .map((r) => r.missing
      ? `| ${r.id} | — | missing checkout | | | | | | | |`
      : `| ${r.id}${r.wip ? " ·wip" : ""} | ${r.stale ? `**${dash(r.canon)}**` : dash(r.canon)} | ${r.counts.installedBlocks} | ` +
        `${r.counts.locals}${r.counts.undeclaredLocals ? ` (**${r.counts.undeclaredLocals}**)` : ""} | ${r.counts.shadows} | ` +
        `${r.counts.standins} | ${r.counts.forks} | ${r.counts.nativeStyled} | ${r.openFixes || "—"} | ${lastDive(r)} |`),
  "",
  "## What each column means",
  "",
  "- **Canon** — the version in the app's `styles/messer/theme.css` header; bold means older than this checkout.",
  "- **Locals** — files in `components/ui/` that are neither a shadcn atom nor a registry block.",
  "- **Shadow** — a second copy of a block the app already installs. Always a defect (`R17`).",
  "- **Stand-in** — a block reimplemented because it was not installed. Install it, or contribute the shape.",
  "- **Fork** — the block's own filename with different bytes; `blocks.mjs --app` names the drift.",
  "- **Native** — raw `<button>`/`<input>` carrying styling utilities, i.e. a hand-built control.",
  "",
  "## Promotion candidates",
  "",
  ...(promotion.length
    ? promotion.map((p) => `- **${p.name}** (${p.kind}) — ${p.apps.join(", ")}`)
    : ["- none: no local component and no stand-in appears in two apps"]),
  "",
  "## Detail",
  "",
  ...rows.filter((r) => !r.missing).flatMap((r) => {
    const bits = [];
    for (const l of r.locals) bits.push(`local \`${l.name}\` (${l.file})${l.declared ? ` — declared: ${l.reason}` : ""}`);
    for (const s of r.shadows) {
      bits.push(s.pending
        ? `shadow \`${s.name}\` in ${s.file} — **declared contribution pending**: ${s.pending.proposal ?? "no proposal named"}`
        : `**shadow** \`${s.name}\` in ${s.file} — registry ships \`${s.item}\``);
    }
    for (const s of r.standins) bits.push(`stand-in \`${s.name}\` in ${s.file} — install \`${s.item}\``);
    for (const s of r.shapes) bits.push(`**hand-built ${s.label} page** in ${s.file} — the canon ships \`${s.block}\``);
    for (const f of r.forks) bits.push(`fork ${f.file} — \`${f.item}\``);
    for (const n of r.native) bits.push(`${n.styled} hand-built control(s) in ${n.file}`);
    return bits.length ? [`**${r.id}** (canon ${dash(r.canon)})`, ...bits.map((b) => `- ${b}`), ""] : [];
  }),
];

fs.mkdirSync(OUT, { recursive: true });
const jsonFile = path.join(OUT, "canon-scorecard.json");
const mdFile = path.join(OUT, "canon-scorecard.md");
fs.writeFileSync(jsonFile, JSON.stringify(result, null, 2));
fs.writeFileSync(mdFile, lines.join("\n") + "\n");

console.log(`${totals.apps} apps · ${totals.stale} behind · ${totals.shadowsUndeclared} undeclared shadows · ${totals.undeclaredLocals} undeclared locals · ${totals.standins} stand-ins · ${totals.native} hand-built controls`);
console.log(`→ ${mdFile}`);
if (totals.shadowsUndeclared) console.error(`  ✗ ${totals.shadowsUndeclared} undeclared shadowed block(s) — a second copy is always a defect (R17)`);
process.exit(totals.shadowsUndeclared ? 1 : 0);
