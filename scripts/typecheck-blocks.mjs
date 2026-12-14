// Every registry block must compile — even the ones no app has installed yet.
//
//   node scripts/typecheck-blocks.mjs            # copy registry/, stub what it imports, run tsc
//   node scripts/typecheck-blocks.mjs --keep     # leave the temp project for inspection
//
// `blocks.mjs` proves an installed copy has not drifted; `dupes.mjs` proves two repos do not carry the
// same file. Neither compiles a block that no app installs, so a broken block could ship until an app
// adopted it (docs/PROPOSALS.md carried this as a known gap). This closes it.
//
// Blocks import the *app's* atoms through `@/components/ui/*` and a few packages. In a checkout those
// do not exist, so every alias and every unresolved package is stubbed as `any`: the gate proves
// syntax, exports, internal types and JSX — not prop compatibility against an app's patched atom.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const KEEP = process.argv.includes("--keep");
const TMP = path.join(ROOT, "node_modules/.cache/messer-blocks");
// Under node_modules: TypeScript walks up to the repo's node_modules for react/@types/react.
const TSC = path.join(ROOT, "node_modules/.bin/tsc");

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "reports"]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e.name) && !/\.d\.ts$/.test(e.name) && !/\.(test|spec)\./.test(e.name)) out.push(p);
  }
  return out;
}

const files = walk(path.join(ROOT, "registry"));
if (!files.length) {
  console.error("typecheck-blocks: no registry sources found");
  process.exit(1);
}

fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(path.join(TMP, "registry"), { recursive: true });
fs.mkdirSync(path.join(TMP, "stubs"), { recursive: true });

for (const file of files) {
  const rel = path.relative(path.join(ROOT, "registry"), file);
  const dest = path.join(TMP, "registry", rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(file, dest);
}

/** Named + default + namespace bindings of an import/export-from clause. */
function bindingsOf(clause) {
  const names = new Set();
  let hasDefault = false;
  let hasNamespace = false;
  const braces = clause.match(/\{([\s\S]*?)\}/);
  if (braces) {
    for (const part of braces[1].split(",")) {
      const original = part.trim().split(/\s+as\s+/)[0]?.trim();
      if (original && /^[A-Za-z_$][\w$]*$/.test(original)) names.add(original);
    }
  }
  const before = clause.split("{")[0].trim().replace(/,$/, "").trim();
  if (before.startsWith("*")) hasNamespace = true;
  else if (before && !before.startsWith("type ")) hasDefault = true;
  return { names, hasDefault, hasNamespace };
}

function aliasPath(spec) {
  // `@/components/ui/button` → stubs/components/ui/button.ts
  return path.join(TMP, "stubs", spec.replace(/^@\//, "") + ".ts");
}

const aliases = new Map(); // spec → { names, hasDefault }
const externals = new Map(); // full spec → { names, hasDefault }
const relatives = new Map(); // unresolved relative spec → { names, hasDefault, from }
const IMPORT_RE = /(?:import|export)\s+(?:type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g;

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(IMPORT_RE)) {
    const [, clause, spec] = m;
    const b = bindingsOf(clause);
    if (spec.startsWith(".")) {
      // A block may import a sibling atom by relative path (`./tooltip`). In an app that file exists in
      // components/ui; in the registry copy it does not, so it is stubbed beside the importer.
      const target = path.resolve(path.dirname(file), spec);
      const exists = [".ts", ".tsx", ".d.ts", "/index.ts", "/index.tsx"].some((ext) => fs.existsSync(target + ext));
      if (exists) continue;
      const key = path.relative(path.join(ROOT, "registry"), target);
      const cur = relatives.get(key) ?? { names: new Set(), hasDefault: false };
      b.names.forEach((n) => cur.names.add(n));
      cur.hasDefault ||= b.hasDefault;
      relatives.set(key, cur);
      continue;
    }
    if (spec.startsWith("@/")) {
      const cur = aliases.get(spec) ?? { names: new Set(), hasDefault: false };
      b.names.forEach((n) => cur.names.add(n));
      cur.hasDefault ||= b.hasDefault;
      aliases.set(spec, cur);
    } else if (spec === "react" || spec.startsWith("react/")) {
      continue; // @types/react is installed
    } else {
      const cur = externals.get(spec) ?? { names: new Set(), hasDefault: false };
      b.names.forEach((n) => cur.names.add(n));
      cur.hasDefault ||= b.hasDefault;
      externals.set(spec, cur);
    }
  }
}

const stubBody = ({ names, hasDefault }) => {
  const lines = ["// generated by scripts/typecheck-blocks.mjs — a stub, not an implementation"];
  if (hasDefault) lines.push("declare const _default: any;", "export default _default;");
  for (const name of names) {
    lines.push(`export declare const ${name}: any;`);
    lines.push(`export type ${name}<T = any> = any;`);
  }
  if (!names.size && !hasDefault) lines.push("export {};");
  return lines.join("\n") + "\n";
};

for (const [spec, info] of aliases) {
  const dest = aliasPath(spec);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, stubBody(info));
}

for (const [spec, info] of externals) {
  const bare = spec.startsWith("@") ? spec.split("/").length === 2 : !spec.includes("/");
  const dest = bare
    ? path.join(TMP, "node_modules", spec, "index.d.ts")
    : path.join(TMP, "node_modules", spec + ".d.ts");
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (bare) {
    fs.writeFileSync(path.join(TMP, "node_modules", spec, "package.json"),
      JSON.stringify({ name: spec, version: "0.0.0", types: "index.d.ts" }, null, 2));
  }
  fs.writeFileSync(dest, stubBody(info));
}

for (const [rel, info] of relatives) {
  const dest = path.join(TMP, "registry", rel + ".ts");
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, stubBody(info));
}

fs.writeFileSync(
  path.join(TMP, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        module: "ESNext",
        moduleResolution: "bundler",
        jsx: "react-jsx",
        strict: false,
        noEmit: true,
        skipLibCheck: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        resolveJsonModule: true,
        baseUrl: ".",
        paths: { "@/*": ["./stubs/*"] },
        types: ["react"],
      },
      include: ["registry/**/*.ts", "registry/**/*.tsx", "stubs/**/*.ts"],
    },
    null,
    2,
  ) + "\n",
);

const result = spawnSync(TSC, ["-p", path.join(TMP, "tsconfig.json"), "--pretty", "false"], {
  encoding: "utf8",
  timeout: 120_000,
});
const out = `${result.stdout || ""}${result.stderr || ""}`;
const errors = out.split("\n").filter((l) => /error TS\d+/.test(l));
const unique = [...new Set(errors.map((l) => l.replace(TMP + "/", "")))].slice(0, 25);

if (result.status === 0) {
  console.log(`typecheck-blocks  ${files.length} registry file(s) · ${aliases.size} alias stub(s) · ${externals.size} package stub(s) · 0 errors`);
} else {
  console.error(`typecheck-blocks  ${files.length} registry file(s) · ${errors.length} error line(s)`);
  for (const line of unique) console.error(`  ✗ ${line}`);
  if (!errors.length) console.error(out.slice(0, 1200));
}
if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true });
else console.log(`  kept: ${TMP}`);
process.exit(result.status === 0 ? 0 : 1);
