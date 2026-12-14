// Messer UI may not lack something shadcn ships without a written reason.
//
//   node scripts/shadcn-sync.mjs              # fetch upstream, compare with canon/shadcn.json
//   node scripts/shadcn-sync.mjs --offline    # compare the recorded upstream list only (CI, no network)
//   node scripts/shadcn-sync.mjs --update     # rewrite canon/shadcn.json from upstream (keeps verdicts)
//   node scripts/shadcn-sync.mjs --json
//
// `atoms.json` is what an app can install. `canon/shadcn.json` is the verdict for every upstream
// component: adopted, adopt (queued), replaced (with the canon block that owns the shape), banned,
// deferred (with a review date) or review (no surface needs it yet). A component with no verdict is a
// hole — the estate's "Messer UI doesn't have it" answer was often true because a third of upstream
// was simply absent, including the carousel two apps hand-rolled.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "canon/shadcn.json");
const URL_INDEX = "https://ui.shadcn.com/r/index.json";
const JSON_OUT = process.argv.includes("--json");
const OFFLINE = process.argv.includes("--offline");
const UPDATE = process.argv.includes("--update");

const doc = JSON.parse(fs.readFileSync(FILE, "utf8"));
const verdicts = doc.components ?? {};

async function upstream() {
  if (OFFLINE) return { names: doc.upstream ?? [], fetched: doc.fetched, live: false };
  try {
    const res = await fetch(URL_INDEX, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    const names = [...new Set(body.filter((i) => i.type === "registry:ui").map((i) => i.name))].sort();
    return { names, fetched: new Date().toISOString().slice(0, 10), live: true };
  } catch (err) {
    console.warn(`shadcn-sync: upstream unreachable (${String(err).split("\n")[0]}); comparing the recorded list`);
    return { names: doc.upstream ?? [], fetched: doc.fetched, live: false };
  }
}

const up = await upstream();
const unadvised = up.names.filter((n) => !verdicts[n]);
const stale = Object.keys(verdicts).filter((n) => !up.names.includes(n));
const byVerdict = {};
for (const [name, v] of Object.entries(verdicts)) (byVerdict[v.verdict] ??= []).push(name);

if (UPDATE && up.live) {
  doc.upstream = up.names;
  doc.fetched = up.fetched;
  for (const name of up.names) {
    if (!doc.components[name]) {
      doc.components[name] = { verdict: "review", reason: "new upstream component — no verdict yet" };
    }
  }
  fs.writeFileSync(FILE, JSON.stringify(doc, null, 2) + "\n");
}

const result = {
  at: new Date().toISOString(),
  live: up.live,
  fetched: up.fetched,
  upstream: up.names.length,
  adopted: (byVerdict.adopted ?? []).length,
  adopt: byVerdict.adopt ?? [],
  replaced: byVerdict.replaced ?? [],
  banned: byVerdict.banned ?? [],
  deferred: byVerdict.deferred ?? [],
  review: byVerdict.review ?? [],
  unadvised,
  stale,
};

if (JSON_OUT) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`shadcn-sync  ${up.names.length} upstream (${up.live ? "live" : `recorded ${up.fetched}`}) · ` +
    `${result.adopted} adopted · ${result.adopt.length} queued · ${result.replaced.length + result.banned.length} replaced/banned · ` +
    `${result.deferred.length} deferred · ${result.review.length} to review · ${unadvised.length} without a verdict`);
  if (unadvised.length) console.error(`  ✗ no verdict: ${unadvised.join(", ")}`);
  if (stale.length) console.error(`  ✗ verdict names a component upstream no longer ships: ${stale.join(", ")}`);
  if (result.adopt.length) console.log(`  · queued to adopt: ${result.adopt.join(", ")}`);
}

process.exit(unadvised.length || stale.length ? 1 : 0);
