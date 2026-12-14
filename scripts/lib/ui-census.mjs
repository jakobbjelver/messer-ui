// The estate's UI census: what each app actually ships, measured against the canon.
//
// One walker, three rules, used by two consumers — `check.mjs --app` (the per-app gate) and
// `canon-audit.mjs` (the estate scorecard). It exists because a build agent that cannot find a block
// hand-rolls one, and the gap was invisible: `blocks.mjs` proves an *installed* copy has not drifted,
// `dupes.mjs` proves two repos do not carry byte-identical files, and neither can see a fresh local
// reimplementation of a block the registry already ships.
//
// Vocabulary:
//   - **local**   a file in `components/ui/` whose name is neither a shadcn atom nor a registry block.
//                 Legal when declared in `.messer-ui.json` (`localComponents`), a warn otherwise.
//   - **shadow**  a file that exports a registry block's name while the app also carries the real block.
//                 The second copy is the defect: it is always a failure.
//   - **stand-in** a file exporting a registry block's name with no real block in the app. The app
//                 needed the block and did not install it (or should contribute it): a warn that names
//                 the item.
//   - **native**  a raw `<button>`/`<input>` in page code carrying styling utilities — a hand-built
//                 control. Counted, warned, and ranked by the scorecard; never silently accepted.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", "out", ".next", ".astro", ".studio", ".turbo",
  ".messer-ui", "coverage", "vendor", "__pycache__", "testdata", "test-data", "fixtures",
  "__fixtures__", "__snapshots__", "__mocks__", "e2e", "playwright-report", ".vercel", ".cache",
  "storybook-static", ".test-out",
]);
const SKIP_FILE_RE = /\.(test|spec|stories)\.|(^|[\\/])sink\.tsx$/i;

/** Field names that make a raw intrinsic control "hand-built" rather than a bare a11y wrapper. */
const STYLE_UTIL = /\b(bg-|h-\d|h-\[|w-full|px-|py-|rounded|border\b|text-(xs|sm|base|lg|xl)|font-|shadow-)/g;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() ? SKIP_DIRS.has(e.name) || /^dist-/.test(e.name) : SKIP_FILE_RE.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

/** Every component name a file exports — function, const, default and the `export { … }` form. */
export function exportsOf(src) {
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const names = new Set();
  // A name imported and then re-exported in one statement list is a pass-through, not a definition.
  const imported = new Set();
  for (const m of clean.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from/g)) {
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name) imported.add(name);
    }
  }
  for (const m of clean.matchAll(/export\s+(?:default\s+)?(?:async\s+)?function\s+([A-Z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of clean.matchAll(/export\s+(?:const|let|var)\s+([A-Z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of clean.matchAll(/export\s*\{([^}]*)\}(\s*from\s*["'][^"']+["'])?/g)) {
    // `export { X } from "./ui/x"` is a re-export of the block, not a second implementation.
    if (m[2]) continue;
    for (const part of m[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name && /^[A-Z_$][\w$]*$/.test(name) && !imported.has(name)) names.add(name);
    }
  }
  return names;
}

/**
 * The canon's component vocabulary, read from the checkout rather than a hand-kept list:
 * shadcn atoms (`scripts/atoms.json`) and every block file under `registry/<item>/`.
 */
export function loadCanon(root = ROOT) {
  const atoms = new Set(
    JSON.parse(fs.readFileSync(path.join(root, "scripts/atoms.json"), "utf8")).map((a) => a.toLowerCase()),
  );
  const blockFiles = new Map(); // basename (lowercase, no ext) → { item, file, exports }
  const blockExports = new Map(); // export name → { item, basename }
  for (const dir of fs.readdirSync(path.join(root, "registry"))) {
    const itemFile = path.join(root, "registry", dir, "registry-item.json");
    if (!fs.existsSync(itemFile)) continue;
    const item = JSON.parse(fs.readFileSync(itemFile, "utf8"));
    for (const f of item.files ?? []) {
      if (!/\.(tsx?|jsx?)$/.test(f.path)) continue;
      const abs = path.join(root, f.path);
      if (!fs.existsSync(abs)) continue;
      const basename = path.basename(f.path).replace(/\.(tsx?|jsx?)$/, "").toLowerCase();
      const ex = exportsOf(fs.readFileSync(abs, "utf8"));
      blockFiles.set(basename, { item: item.name, file: abs, exports: ex });
      for (const name of ex) blockExports.set(name, { item: item.name, basename });
    }
  }
  return { root, atoms, blockFiles, blockExports };
}

/** The app's own declaration file; the app's copy wins over any ledger entry. */
export function readDeclaration(appDir) {
  const file = path.join(appDir, ".messer-ui.json");
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

/** Page-level shapes the canon ships a block for: a route that rebuilds one by hand is drift. */
const SHAPES = [
  { re: /(^|[\\/])settings\.(tsx|jsx)$/, block: "settings-page", label: "settings" },
  { re: /(^|[\\/])(login|sign-?in)\.(tsx|jsx)$/, block: "page-login", label: "login" },
  { re: /(^|[\\/])not-found\.(tsx|jsx)$/, block: "page-not-found", label: "not-found" },
];

/** An overlay atom composed outside its block: the composition is the shared shape, not the atom. */
const SOLO = [
  { atom: "sheet", tag: "<SheetContent", block: "panel" },
  { atom: "drawer", tag: "<DrawerContent", block: "panel" },
  { atom: "dialog", tag: "<DialogContent", block: "confirm-dialog" },
  { atom: "alert-dialog", tag: "<AlertDialogContent", block: "confirm-dialog" },
];

/** Class names that say "this is not a styled control" — a bare or screen-reader-only element. */
const UNSTYLED = /^(sr-only|hidden|contents|peer|group)?$/;

const inUiDir = (rel) => /(^|[\\/])components[\\/]ui([\\/]|$)/.test(rel);
const baseName = (rel) => path.basename(rel).replace(/\.(tsx?|jsx?)$/, "").toLowerCase();

/**
 * Measure one app. Returns a plain object; no printing, no exit codes — the callers decide severity.
 */
export function censusApp(appDir, canon = loadCanon()) {
  const declaration = readDeclaration(appDir);
  const declaredLocals = new Map(
    (declaration.localComponents ?? []).map((d) => [String(d.name ?? "").toLowerCase(), d]),
  );
  const declaredNative = new Set((declaration.nativeControls ?? []).map((d) => String(d.file ?? "")));
  // A block reimplemented because the canon lacks the variant is a *contribution*, not a defect —
  // but only when the app says so, with the reason and the proposal, in its own declaration file.
  // Undeclared is the defect: that is the copy nobody can see.
  const pending = new Map(
    (declaration.pendingContributions ?? []).map((d) => [String(d.file ?? "").replace(/^\.\//, ""), d]),
  );

  const files = walk(appDir);
  const uiFiles = files.filter((f) => inUiDir(path.relative(appDir, f)));

  // The app's own copies of registry blocks, by content: a block is "installed" only when the bytes
  // match the registry. Presence of the filename is not enough — blocks.mjs already reports a drifted
  // installed copy, and the census must not turn that into a phantom duplicate.
  const registryBytes = new Map(); // basename → exact source text
  for (const [base, meta] of canon.blockFiles) registryBytes.set(base, fs.readFileSync(meta.file, "utf8"));
  const installed = new Set();
  const forks = [];
  for (const f of uiFiles) {
    const base = baseName(f);
    const src = fs.readFileSync(f, "utf8");
    if (!registryBytes.has(base)) continue;
    if (src === registryBytes.get(base)) installed.add(base);
    else forks.push({ file: path.relative(appDir, f), name: base, item: canon.blockFiles.get(base).item });
  }

  const locals = [];
  const shadows = [];
  const standins = [];
  const shapes = [];
  const solo = [];
  const native = [];

  for (const f of files) {
    const rel = path.relative(appDir, f);
    const base = baseName(rel);
    const isUi = inUiDir(rel);
    const src = fs.readFileSync(f, "utf8");
    const ex = exportsOf(src);

    if (isUi && !canon.atoms.has(base) && !canon.blockFiles.has(base)) {
      const d = declaredLocals.get(base);
      locals.push({ file: rel, name: base, declared: Boolean(d), reason: d?.reason ?? "", grade: d?.grade ?? "" });
    }

    // A screen names itself after the screen (`pages/settings.tsx` exporting `SettingsPage`), so a
    // route file is never a component copy. Only real component files are tested for shadowing.
    const isScreen = /(^|[\\/])(pages|routes|views)([\\/]|$)/.test(rel) ||
      /(^|[\\/])(page|not-found)\.(tsx|jsx)$/.test(rel);
    for (const name of ex) {
      if (isScreen) continue;
      // An atom may re-export a sibling atom (request-games' `field` re-exports `Checkbox`); that is
      // the atom's own composition, not a copy of our block.
      if (canon.atoms.has(base)) continue;
      const hit = canon.blockExports.get(name);
      if (!hit) continue;
      // The registry file itself, vendored under the right name, is the block — not a copy.
      if (isUi && base === hit.basename) continue;
      const row = { file: rel, name, item: hit.item };
      const declared = pending.get(rel);
      if (declared) row.pending = declared;
      if (installed.has(hit.basename)) shadows.push(row);
      else standins.push(row);
    }

    // A page-level shape the canon ships a block for (a settings page, a login, a not-found). The
    // block exists and the route rebuilds it: that is the "clear misses in Settings page" defect,
    // measured instead of remembered.
    if (!inUiDir(rel)) {
      for (const shape of SHAPES) {
        if (!shape.re.test(rel)) continue;
        const importsBlock = new RegExp(`components/(ui/)?${shape.block}["']`).test(src);
        if (!importsBlock) shapes.push({ file: rel, block: shape.block, label: shape.label });
      }
    }

    // An overlay atom composed by hand: the panel's header/footer/motion are the block's contract, and
    // composing the atom is how two apps ended up with two sheets (R23).
    if (!isUi && !isScreen) {
      for (const rule of SOLO) {
        const importsAtom = new RegExp(`["'][^"']*(?:ui/|/ui/)${rule.atom}["']`).test(src);
        if (importsAtom && src.includes(rule.tag)) solo.push({ file: rel, block: rule.block, atom: rule.atom });
      }
    }

    // A page-level control the app built by hand: a raw intrinsic carrying styling. A bare `<button>`
    // used as an a11y wrapper is not counted, and neither is any file the app declared.
    if (!isUi && !declaredNative.has(rel)) {
      let count = 0;
      let styled = 0;
      const tags = {};
      for (const m of src.matchAll(/<(button|input|select|textarea)\b([^>]{0,600})>/gs)) {
        const tag = m[1];
        tags[tag] = (tags[tag] ?? 0) + 1;
        count += 1;
        const cls = /className=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\})/.exec(m[2]);
        const value = cls ? cls.slice(1).filter(Boolean).join(" ").trim() : "";
        if (!UNSTYLED.test(value)) styled += 1;
      }
      if (styled) native.push({ file: rel, styled, total: count, tags });
    }
  }

  const themeFile = uiFiles.find((f) => /styles[\\/]messer[\\/]theme\.css$/.test(f)) ??
    files.find((f) => /styles[\\/]messer[\\/]theme\.css$/.test(f));
  const canonVersion = themeFile
    ? (fs.readFileSync(themeFile, "utf8").match(/messer-ui canon ([\d.]+)/)?.[1] ?? null)
    : null;

  return {
    app: path.basename(appDir),
    dir: appDir,
    canonVersion,
    counts: {
      files: files.length,
      ui: uiFiles.length,
      installedBlocks: installed.size,
      locals: locals.length,
      undeclaredLocals: locals.filter((l) => !l.declared).length,
      shadows: shadows.length,
      shadowsUndeclared: shadows.filter((s) => !s.pending).length,
      standins: standins.length,
      forks: forks.length,
      shapes: shapes.length,
      solo: solo.length,
      nativeStyled: native.reduce((n, r) => n + r.styled, 0),
      nativeFiles: native.length,
    },
    locals,
    shadows,
    standins,
    forks,
    shapes,
    solo,
    native,
  };
}
