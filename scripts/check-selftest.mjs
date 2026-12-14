// Proves the conformance gate bites: renders fixtures/violations.html, runs check.mjs against it,
// and asserts that every new rule check fails with the expected message prefix.
//
//   node scripts/check-selftest.mjs
//
// A gate that cannot be shown failing is not a gate.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { serve } from "./lib/serve.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const EXPECT = [
  ["R2 shadow", "a static panel with a shadow"],
  ["R6 tabular", "a proportional data number"],
  ["R7", "five hues and two primary actions"],
  ["R8 status", "a status badge without an icon"],
  ["R10", "a 30px control"],
  ["hover#", "a shadow and accent swap on hover"],
  ["focus/", "an input with no focus ring"],
  ["disabled/", "a disabled control that still looks clickable"],
  ["selected/", "an opaque selected row with no accent rule"],
  ["§16 header row", "a topbar row wider than the page container"],
  ["§19", "a line below the 10px type floor"],
  ["R3 h1", "an h1 set in mono"],
];

const server = await serve(ROOT);
const url = `${server.url}/fixtures/violations.html`;

// Spawn, not spawnSync: the child fetches over HTTP from this process, so the event loop must stay
// free to answer it. spawnSync deadlocks exactly here (page.goto timeout).
const child = spawn(
  process.execPath,
  [path.join(ROOT, "scripts/check.mjs"), "--url", url, "--no-reference", "--json"],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let stdout = "";
let stderr = "";
child.stdout.on("data", (d) => (stdout += d));
child.stderr.on("data", (d) => (stderr += d));
await new Promise((resolve) => child.on("close", resolve));
server.close();

let result;
try {
  result = JSON.parse(stdout);
} catch {
  console.error("selftest: check.mjs did not return JSON");
  console.error(stdout || stderr);
  process.exit(1);
}

const pad = (s, n) => String(s).padEnd(n);
const missing = [];
const seen = [];

for (const [prefix, what] of EXPECT) {
  const hit = result.fails.find((f) => f.includes(prefix));
  if (hit) seen.push([prefix, hit]);
  else missing.push([prefix, what]);
}

for (const [prefix, message] of seen) {
  console.log(`  ✓ ${pad(prefix, 12)} ${message}`);
}

if (missing.length) {
  console.error(`\nselftest FAILED — ${missing.length} check(s) did not fire:`);
  for (const [prefix, what] of missing) console.error(`  ✗ ${prefix} — ${what}`);
  console.error(`\n${result.fails.length} failure(s) reported in total:`);
  for (const f of result.fails) console.error("    " + f);
  process.exit(1);
}

// R16 is a static rule, so the browser fixture cannot prove it: give it a throwaway app.
const tmpApp = fs.mkdtempSync(path.join(os.tmpdir(), "messer-r16-"));
fs.writeFileSync(
  path.join(tmpApp, "bad.tsx"),
  'export function F() {\n  return (\n    <label htmlFor="pw">\n      <span>Password</span>\n      <button type="button">Generate</button>\n    </label>\n  );\n}\n',
);
const r16 = spawnSync(process.execPath, [path.join(ROOT, "scripts/check.mjs"), "--app", tmpApp, "--static", "--json"], { encoding: "utf8" });
let r16fails = [];
try {
  r16fails = JSON.parse(r16.stdout).fails ?? [];
} catch {}
const r16ok = r16fails.some((f) => /inside a <label>/.test(f));
console.log(`  ${r16ok ? "✓" : "✗"} ${'R16'.padEnd(12)} a <button> inside a <label>`);
if (!r16ok) {
  console.error("       expected a R16 failure, got:", r16fails.join(" | ") || r16.stdout.slice(0, 200));
  process.exitCode = 1;
}
fs.rmSync(tmpApp, { recursive: true, force: true });

// R17 is static too: an app that installs a block and keeps its own copy of it. The fixture carries
// the real `hybrid-tooltip` block plus a second file exporting `InfoTip`, which is exactly the shape
// the estate grew (five Loaders, three InfoTips) and the one no existing gate could see.
const tmpR17 = fs.mkdtempSync(path.join(os.tmpdir(), "messer-r17-"));
fs.mkdirSync(path.join(tmpR17, "src/components/ui"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "registry/hybrid-tooltip/hybrid-tooltip.tsx"), path.join(tmpR17, "src/components/ui/hybrid-tooltip.tsx"));
fs.writeFileSync(
  path.join(tmpR17, "src/components/ui/info-tip.tsx"),
  'export function InfoTip({ children }: { children: React.ReactNode }) {\n  return <span title={String(children)} />;\n}\n',
);
fs.writeFileSync(
  path.join(tmpR17, "src/components/ui/sheet.tsx"),
  'export function SheetContent() {\n  return <div className="fixed duration-500 data-[state=open]:duration-500" />;\n}\n',
);
fs.writeFileSync(
  path.join(tmpR17, "src/components/thing-sheet.tsx"),
  'import { SheetContent } from "@/components/ui/sheet";\nexport function ThingSheet() {\n  return <SheetContent />;\n}\n',
);
fs.writeFileSync(
  path.join(tmpR17, "src/components/page-thing.tsx"),
  'export function Thing() {\n  return <button className="flex h-8 items-center border border-border px-3">Go</button>;\n}\n',
);
const r17 = spawnSync(process.execPath, [path.join(ROOT, "scripts/check.mjs"), "--app", tmpR17, "--static", "--json"], { encoding: "utf8" });
let r17res = { fails: [], warns: [] };
try {
  r17res = JSON.parse(r17.stdout);
} catch {}
const r17fail = (r17res.fails ?? []).some((f) => /second copy of registry block/.test(f));
const r18warn = (r17res.warns ?? []).some((w) => /hand-built <button>/.test(w));
const r23warn = (r17res.warns ?? []).some((w) => /atom is composed by hand/.test(w));
const r24fail = (r17res.fails ?? []).some((f) => /R24 overlay duration/.test(f));
console.log(`  ${r17fail ? "✓" : "✗"} ${'R17'.padEnd(12)} a second copy of an installed block`);
if (!r17fail) {
  console.error("       expected an R17 failure, got:", (r17res.fails ?? []).join(" | ") || r17.stdout.slice(0, 200));
  process.exitCode = 1;
}
console.log(`  ${r18warn ? "✓" : "✗"} ${'R18'.padEnd(12)} a hand-built control in page code (warn)`);
if (!r18warn) {
  console.error("       expected an R18 warning, got:", (r17res.warns ?? []).join(" | ") || r17.stdout.slice(0, 200));
  process.exitCode = 1;
}
console.log(`  ${r23warn ? "✓" : "✗"} ${'R23'.padEnd(12)} an overlay atom composed by hand (warn)`);
if (!r23warn) {
  console.error("       expected an R23 warning, got:", (r17res.warns ?? []).join(" | ") || r17.stdout.slice(0, 200));
  process.exitCode = 1;
}
console.log(`  ${r24fail ? "✓" : "✗"} ${'R24'.padEnd(12)} an overlay slower than the canon (500ms sheet)`);
if (!r24fail) {
  console.error("       expected an R24 failure, got:", (r17res.fails ?? []).join(" | ") || r17.stdout.slice(0, 200));
  process.exitCode = 1;
}
fs.rmSync(tmpR17, { recursive: true, force: true });

// §16's phone width is a URL-driven assertion (a fixture sink only overflows at 390), so it is proven
// against its own fixture: app-conformance must fail the page and name the widest offending element.
// A gate that cannot be shown failing is not a gate.
const phoneServer = await serve(ROOT);
const phoneChild = spawn(
  process.execPath,
  [path.join(ROOT, "scripts/app-conformance.mjs"), "--url", `${phoneServer.url}/fixtures/phone-overflow.html`, "--theme", "light"],
  { stdio: ["ignore", "pipe", "pipe"] },
);
let phoneOut = "";
phoneChild.stdout.on("data", (d) => (phoneOut += d));
phoneChild.stderr.on("data", (d) => (phoneOut += d));
const phoneCode = await new Promise((resolve) => phoneChild.on("close", resolve));
phoneServer.close();
const phoneLine = phoneOut.split("\n").find((l) => l.includes("§16 the page is"));
const phoneOk = phoneCode !== 0 && Boolean(phoneLine) && /widest is </.test(phoneLine);
console.log(`  ${phoneOk ? "✓" : "✗"} ${"§16 phone".padEnd(12)} a page wider than a 390px phone (exit ${phoneCode})`);
if (!phoneOk) {
  console.error("       expected a §16 phone-width failure, got:", phoneOut.slice(0, 400));
  process.exitCode = 1;
} else {
  console.log(`       ${phoneLine.trim()}`);
}

console.log(`\nselftest  ${seen.length + (r16ok ? 1 : 0) + (r17fail ? 1 : 0) + (r18warn ? 1 : 0) + (r23warn ? 1 : 0) + (r24fail ? 1 : 0) + (phoneOk ? 1 : 0)}/${EXPECT.length + 6} checks fired as expected ✓`);
