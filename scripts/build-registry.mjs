// canon/tokens.json + brand/*.json → packages/css/{theme,type}.css and the shadcn registry.
// Everything it writes is generated; edit canon/ or brand/ instead.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { accentFg, chartRamp, categoricalRamp } from "./lib/color.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const write = (p, body) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, p), body);
};

const pkg = read("package.json");
const HEADER = `/* messer-ui canon ${pkg.version} — generated from canon/ and brand/; do not edit. */`;

const tokens = read("canon/tokens.json");
const brands = fs
  .readdirSync(path.join(ROOT, "brand"))
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => read(`brand/${f}`));

const DEFAULT_BRAND = "portal";
const RADIUS = ["sm", "md", "lg", "xl", "2xl", "3xl", "4xl"];
const T = tokens.type;

// ── colours ─────────────────────────────────────────────────────────────────
function brandVars(brand, mode) {
  const accent = brand.accent[mode];
  return {
    "--primary": accent,
    "--primary-foreground": accentFg(accent),
    "--primary-hover": `color-mix(in oklab, ${accent} 86%, ${mode === "dark" ? "#ffffff" : "#000000"})`,
    "--ring": accent,
    ...Object.fromEntries(chartRamp(accent, mode).map((step, i) => [`--chart-${i + 1}`, step])),
    ...Object.fromEntries(categoricalRamp(accent, mode).map((step, i) => [`--chart-cat-${i + 1}`, step])),
  };
}

function baseVars(mode, brand) {
  const c = tokens.color[mode];
  const v = (k) => c[k].$value;
  return {
    "--background": v("bg"),
    "--foreground": v("text"),
    "--surface": v("surface"),
    "--surface-2": v("surface-2"),
    "--card": v("surface"),
    "--card-foreground": v("text"),
    "--popover": v("surface"),
    "--popover-foreground": v("text"),
    "--secondary": v("surface-2"),
    "--secondary-foreground": v("text"),
    "--muted": v("surface-2"),
    "--muted-foreground": v("text-3"),
    "--accent": v("surface-2"),
    "--accent-foreground": v("text"),
    "--destructive": v("danger"),
    "--destructive-foreground": v("on-status"),
    "--success": v("success"),
    "--warning": v("warning"),
    "--text-2": v("text-2"),
    "--text-3": v("text-3"),
    "--border": v("border"),
    "--border-strong": v("border-strong"),
    "--input": v("border"),
    ...brandVars(brand, mode),
  };
}

const ink = {
  "--radius": "0px",
  ...Object.fromEntries(RADIUS.map((k) => [`--radius-${k}`, "0px"])),
  "--font-sans": `var(--font-golos, ${tokens.font.sans.$value})`,
  "--font-mono": `var(--font-jetbrains, ${tokens.font.mono.$value})`,
  "--ctl-sm": tokens.size["ctl-sm"].$value,
  "--ctl": tokens.size.ctl.$value,
  "--ctl-lg": tokens.size["ctl-lg"].$value,
  "--row-sm": tokens.size["row-sm"].$value,
  "--row": tokens.size.row.$value,
  "--page-pad": tokens.size.page.$value,
  "--shell": tokens.size.shell.$value,
  "--shell-narrow": tokens.size["shell-narrow"].$value,
  "--shell-wide": tokens.size["shell-wide"].$value,
  "--dur-fast": tokens.motion.duration.fast.$value,
  "--dur-mid": tokens.motion.duration.mid.$value,
  "--dur-slow": tokens.motion.duration.slow.$value,
  "--ease": `cubic-bezier(${tokens.motion.easing.standard.$value.join(",")})`,
  "--shadow-pop": "0 8px 24px rgb(0 0 0 / 0.12)",
  ...Object.fromEntries(
    Object.entries(tokens.space)
      .filter(([k]) => !k.startsWith("$"))
      .map(([k, v]) => [`--space-${k}`, v.$value]),
  ),
  ...Object.fromEntries(
    Object.entries(T)
      .filter(([k]) => !k.startsWith("$"))
      .map(([k, v]) => [`--text-${k}`, v.$value.fontSize]),
  ),
  "--tracking-label": T.label.$value.letterSpacing,
};

const colorTheme = {
  "--color-background": "var(--background)",
  "--color-foreground": "var(--foreground)",
  "--color-card": "var(--card)",
  "--color-card-foreground": "var(--card-foreground)",
  "--color-popover": "var(--popover)",
  "--color-popover-foreground": "var(--popover-foreground)",
  "--color-primary": "var(--primary)",
  "--color-primary-foreground": "var(--primary-foreground)",
  "--color-secondary": "var(--secondary)",
  "--color-secondary-foreground": "var(--secondary-foreground)",
  "--color-muted": "var(--muted)",
  "--color-muted-foreground": "var(--muted-foreground)",
  "--color-accent": "var(--accent)",
  "--color-accent-foreground": "var(--accent-foreground)",
  "--color-destructive": "var(--destructive)",
  "--color-destructive-foreground": "var(--destructive-foreground)",
  "--color-success": "var(--success)",
  "--color-warning": "var(--warning)",
  "--color-border": "var(--border)",
  "--color-input": "var(--input)",
  "--color-ring": "var(--ring)",
  ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`--color-chart-${i}`, `var(--chart-${i})`])),
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`--color-chart-cat-${i}`, `var(--chart-cat-${i})`])),
  ...Object.fromEntries(RADIUS.map((k) => [`--radius-${k}`, "0px"])),
};

// ── type ────────────────────────────────────────────────────────────────────
const family = (v) => (String(v).includes("mono") ? "var(--font-mono)" : "var(--font-sans)");
const typeDecl = (t) => {
  const d = {
    "font-family": family(t.fontFamily),
    "font-size": t.fontSize,
    "font-weight": String(t.fontWeight),
    "line-height": t.lineHeight,
  };
  if (t.letterSpacing && t.letterSpacing !== "0") d["letter-spacing"] = t.letterSpacing;
  return d;
};

const typeRules = {
  html: { "font-family": "var(--font-sans)" },
  body: {
    "background-color": "var(--background)",
    color: "var(--foreground)",
    ...typeDecl(T.body.$value),
    "font-variant-numeric": "tabular-nums",
  },
  h1: typeDecl(T.h1.$value),
  h2: typeDecl(T.h2.$value),
  h3: typeDecl(T.h3.$value),
  h4: typeDecl(T.h4.$value),
  "h5, h6": typeDecl(T.h4.$value),
  ".prose": typeDecl(T.prose.$value),
  ".m-small, small": typeDecl(T.small.$value),
  ".m-label": { ...typeDecl(T.label.$value), "text-transform": "uppercase", color: "var(--text-3)" },
  ".m-data": { ...typeDecl(T.data.$value), "font-variant-numeric": "tabular-nums" },
  "code, kbd, pre, samp": typeDecl(T.code.$value),
  table: { "font-variant-numeric": "tabular-nums" },
};

const decl = (obj, indent) =>
  Object.entries(obj).map(([k, v]) => `${indent}${k}: ${v};`).join("\n");
const rulesToCss = (rules, indent = "  ") =>
  Object.entries(rules).map(([sel, d]) => `${indent}${sel} {\n${decl(d, indent + "  ")}\n${indent}}`).join("\n\n");

// Base rules that every consumer needs from the file-based install too, not only from the
// messer-fingerprint registry item. One definition, two outputs, so they cannot drift.
const baseShellRules = {
  "*": { "border-color": "var(--border)" },
  "::selection": { "background-color": "var(--primary)", "color": "var(--primary-foreground)" },
  ":focus-visible": { outline: "2px solid var(--ring)", "outline-offset": "2px", "border-radius": "0" },
};

// The loader block's own marks: four pixels of currentColor, nine of them, one wave. Here rather
// than in the component so a port without Tailwind's arbitrary-property build gets the same mark.
const loaderRules = `
/* loader — the canon's loading mark (registry/loader). Nine 4px cells, one wave. */
.messer-loader {
  display: grid;
  grid-template-columns: repeat(3, 4px);
  gap: 2px;
}
.messer-loader > span {
  width: 4px;
  height: 4px;
  background: currentColor;
  animation: messer-loader-wave 1.1s ease-in-out infinite;
}
@keyframes messer-loader-wave {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .messer-loader > span { animation: none; opacity: 0.6; }
}
`;

write(
  "packages/css/type.css",
  `${HEADER}\n\n@layer base {\n${rulesToCss(typeRules)}\n}\n`,
);

// ── theme.css ───────────────────────────────────────────────────────────────
const def = brands.find((b) => b.project === DEFAULT_BRAND);
write(
  "packages/css/theme.css",
  `${HEADER}
/* Values come from canon/tokens.json and brand/${DEFAULT_BRAND}.json. */

:root {
  color-scheme: light;
${decl({ ...ink, ...baseVars("light", def) }, "  ")}
}

.dark {
  color-scheme: dark;
${decl(baseVars("dark", def), "  ")}
}

@theme inline {
${decl(colorTheme, "  ")}
}

@layer base {
${rulesToCss(baseShellRules)}
}
${loaderRules}`,
);

// ── brand css (file-based install; the CLI's cssVars merge mangles extra keys) ─
const brandCss = (b) => `${HEADER}
/* brand ${b.project} — accent and chart ramps only. */
:root {
${decl(brandVars(b, "light"), "  ")}
}

.dark {
${decl(brandVars(b, "dark"), "  ")}
}
`;
for (const b of brands) write(`packages/css/brand/${b.project}.css`, brandCss(b));

// ── registry ────────────────────────────────────────────────────────────────
const SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const SHADCN_KEYS = new Set([
  "--background", "--foreground", "--card", "--card-foreground", "--popover", "--popover-foreground",
  "--primary", "--primary-foreground", "--secondary", "--secondary-foreground", "--muted",
  "--muted-foreground", "--accent", "--accent-foreground", "--destructive", "--destructive-foreground",
  "--border", "--input", "--ring", "--radius",
  "--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5",
  "--chart-cat-1", "--chart-cat-2", "--chart-cat-3", "--chart-cat-4", "--chart-cat-5", "--chart-cat-6",
]);
const shadcnOnly = (vars) => Object.fromEntries(Object.entries(vars).filter(([k]) => SHADCN_KEYS.has(k)));
const base = { $schema: SCHEMA };

const styleItem = {
  ...base,
  name: "messer-style",
  type: "registry:style",
  title: "Messer UI — style",
  description:
    "The fixed frame: Lyra geometry, neutral surfaces, zero radius, Golos Text + JetBrains Mono, Phosphor icons. Install first, then a brand.",
  cssVars: {
    theme: { ...colorTheme, "--font-sans": ink["--font-sans"], "--font-mono": ink["--font-mono"] },
    light: shadcnOnly({ "--radius": "0px", ...baseVars("light", def) }),
    dark: shadcnOnly({ "--radius": "0px", ...baseVars("dark", def) }),
  },
};

const fontsItem = {
  ...base,
  name: "messer-fonts",
  type: "registry:theme",
  title: "Messer UI — fonts",
  description:
    "Golos Text (human voice) and JetBrains Mono (machine voice). With next/font, keep this item and expose --font-golos / --font-jetbrains; the stack picks them up.",
  cssVars: {
    theme: {
      "--font-sans": `var(--font-golos, ${tokens.font.sans.$value})`,
      "--font-mono": `var(--font-jetbrains, ${tokens.font.mono.$value})`,
    },
  },
};

const fingerprintItem = {
  ...base,
  name: "messer-fingerprint",
  type: "registry:style",
  title: "Messer UI — fingerprint",
  description:
    "The ten rules as CSS: heading voices, one label style, tabular numbers, hairline borders, square focus, reduced motion. No colours.",
  css: {
    ...baseShellRules,
    html: { "-webkit-font-smoothing": "antialiased", "-moz-osx-font-smoothing": "grayscale" },
    ...typeRules,
  },
};

const componentItems = [
  {
    name: "status-badge",
    title: "Messer UI — status badge",
    description:
      "Rule 8 as a component: icon + label, colour reinforcing only. Four statuses, one shape.",
    files: [{ path: "registry/status-badge/status-badge.tsx", type: "registry:ui", target: "components/ui/status-badge.tsx" }],
    // declared, never inferred: inference reads `cn` out of `import { cn } from "@/lib/utils"`
    // and installs a package called cn. The badge is the app's own component, not ours to rewrite.
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "page-header",
    title: "Messer UI — page header",
    description:
      "Eyebrow (mono), title (h1, human voice), optional description and right-aligned actions.",
    files: [{ path: "registry/page-header/page-header.tsx", type: "registry:ui", target: "components/ui/page-header.tsx" }],
    dependencies: [],
  },
].map((c) => ({ ...base, type: "registry:ui", ...c }));

const blockItems = [
  {
    name: "back-link",
    title: "Messer UI — back link",
    description:
      "The one way back (canon §20): a 32px outlined control with a Phosphor arrow and a destination label. Presentational — the app resolves the origin into `href`/`label` and may restore its state through `onNavigate`.",
    files: [{ path: "registry/back-link/back-link.tsx", type: "registry:ui", target: "components/ui/back-link.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "nav-link",
    title: "Messer UI — nav link",
    description:
      "The family's text link (canon §21): a 12px destination arrow — ArrowRight internal, ArrowUpRight external — with a hover underline. Presentational; the app supplies href and may route through linkComponent.",
    files: [{ path: "registry/nav-link/nav-link.tsx", type: "registry:ui", target: "components/ui/nav-link.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "row-link",
    title: "Messer UI — row link",
    description:
      "A row that navigates as one target: the title is the anchor, its inset pseudo-element is the hit area, and the hover underline plus destination arrow ride on the row's `group`. Give the row `class=\"group relative\"`.",
    files: [{ path: "registry/row-link/row-link.tsx", type: "registry:ui", target: "components/ui/row-link.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "checkbox",
    title: "Messer UI — checkbox",
    description:
      "Native checkbox styled with appearance-none: square, 16px, no shadow, focus from the base ring. Works in Radix, Base UI and Astro without a primitive. Optional label; indeterminate is the input's own property.",
    files: [{ path: "registry/checkbox/checkbox.tsx", type: "registry:ui", target: "components/ui/checkbox.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "app-shell",
    title: "Messer UI — app shell",
    description:
      "Sidebar or topbar frame: one brand glyph (never a logo plate), nav with aria-current and an accent rule, and a phone bar that folds the nav into a 32px menu button instead of scrolling it. Presentational: pass `active` and `linkComponent` — no framework imports.",
    files: [{ path: "registry/app-shell/app-shell.tsx", type: "registry:ui", target: "components/ui/app-shell.tsx" }],
    dependencies: [],
  },
  {
    name: "page-container",
    title: "Messer UI — page container",
    description:
      "The page's measure (canon §16): one of three container stops from the canon tokens (default 1152, narrow 896, wide 1440) with the shared gutter. Pass the same `container` to AppShell so the topbar's row lines up with the content.",
    files: [{ path: "registry/page-container/page-container.tsx", type: "registry:ui", target: "components/ui/page-container.tsx" }],
    dependencies: [],
  },
  {
    name: "theme-toggle",
    title: "Messer UI — theme toggle",
    description:
      "The 32 px outlined light/dark control for AppShell's `actions` slot. Presentational: pass `dark` and `onToggle` and keep the storage hook in the app (next-themes or a local useTheme).",
    files: [{ path: "registry/theme-toggle/theme-toggle.tsx", type: "registry:ui", target: "components/ui/theme-toggle.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "hybrid-tooltip",
    title: "Messer UI — hybrid tooltip",
    description:
      "One tooltip for pointer and touch: hover shows a tooltip, a coarse pointer opens a popover on tap. Exports `InfoTip`, the standard 28px info trigger for a sentence that does not belong as standing copy. Requires the app's own `tooltip` and `popover` components; its provider supplies the touch context.",
    files: [{ path: "registry/hybrid-tooltip/hybrid-tooltip.tsx", type: "registry:ui", target: "components/ui/hybrid-tooltip.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "disclosure",
    title: "Messer UI — disclosure",
    description:
      "The one collapsible: a 32px button with its chevron and label on one row, `aria-expanded`/`aria-controls`, and the panel mounted only while open. Never a raw `<details>` summary.",
    files: [{ path: "registry/disclosure/disclosure.tsx", type: "registry:ui", target: "components/ui/disclosure.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "infinite-list",
    title: "Messer UI — infinite list",
    description:
      "For a page-final list that can grow without a natural end: `useInfiniteReveal` reveals one page at a time as its sentinel enters the viewport; `InfiniteSentinel` owns the row. Not a See more replacement for lists that sit above other content.",
    files: [{ path: "registry/infinite-list/infinite-list.tsx", type: "registry:ui", target: "components/ui/infinite-list.tsx" }],
    dependencies: [],
  },
  {
    name: "page-footer",
    title: "Messer UI — page footer",
    description:
      "The page's own footer for disclaimers, generated timestamps and migration notes. It sits after the last content — including a page-final infinite list — never as a paragraph between cards. The global shell footer keeps only the version.",
    files: [{ path: "registry/page-footer/page-footer.tsx", type: "registry:ui", target: "components/ui/page-footer.tsx" }],
    dependencies: [],
  },
  {
    name: "confirm-dialog",
    title: "Messer UI — confirm dialog",
    description:
      "The one confirmation shape: a Radix AlertDialog with a 32px cancel and a destructive/default action, focus trapping and labelled/described semantics. Use it for start, close, reset and other irreversible actions.",
    files: [{ path: "registry/confirm-dialog/confirm-dialog.tsx", type: "registry:ui", target: "components/ui/confirm-dialog.tsx" }],
    dependencies: ["radix-ui"],
  },
  {
    name: "empty-state",
    title: "Messer UI — empty state",
    description:
      "What this is, why it is empty, one action. Panel or bare, icon decorative, title carries the meaning. `align=\"top\"` for a page-level empty state (horizontally centred, under the header); `center` for a card.",
    files: [{ path: "registry/empty-state/empty-state.tsx", type: "registry:ui", target: "components/ui/empty-state.tsx" }],
    dependencies: [],
  },
  {
    name: "see-more",
    title: "Messer UI — see more",
    description:
      "A long list's first 8 rows and one accessible Show all N / Show fewer control. `useSeeMore` owns the slice and the controlled list id; the button renders nothing when the list fits.",
    files: [{ path: "registry/see-more/see-more.tsx", type: "registry:ui", target: "components/ui/see-more.tsx" }],
    dependencies: [],
  },
  {
    name: "loader",
    title: "Messer UI — loader",
    description:
      "The canon's one loading mark: nine 4px squares in a 3x3 grid, one wave, reduced-motion aware. Sits in the region the content will fill, whose height the caller reserves. Never a skeleton.",
    files: [{ path: "registry/loader/loader.tsx", type: "registry:ui", target: "components/ui/loader.tsx" }],
    dependencies: [],
  },
  {
    name: "document-title",
    title: "Messer UI — document title",
    description:
      "`formatTitle` + `useDocumentTitle`: `<Screen> · <Product>` with a `(n) ` prefix when work is waiting on the person. One function per app, so a title cannot disagree with itself or go stale.",
    files: [{ path: "registry/document-title/document-title.ts", type: "registry:ui", target: "components/ui/document-title.ts" }],
    dependencies: [],
  },
  {
    name: "stat",
    title: "Messer UI — stat",
    description:
      "One number with its label: mono-caps label, tabular value, optional trend as icon + value with status colour reinforcing.",
    files: [{ path: "registry/stat/stat.tsx", type: "registry:ui", target: "components/ui/stat.tsx" }],
    dependencies: [],
  },
  {
    name: "page-toolbar",
    title: "Messer UI — page toolbar",
    description: "The row between the page header and the content: search and filters left, actions right, 32px tall.",
    files: [{ path: "registry/page-toolbar/page-toolbar.tsx", type: "registry:ui", target: "components/ui/page-toolbar.tsx" }],
    dependencies: [],
  },
  {
    name: "time",
    title: "Messer UI — time",
    description:
      "A timestamp in the machine voice: mono, tabular, absolute value in the title. Relative, absolute or both; no date library.",
    files: [{ path: "registry/time/time.tsx", type: "registry:ui", target: "components/ui/time.tsx" }],
    dependencies: [],
  },
  {
    name: "form-field",
    title: "Messer UI — form field",
    description:
      "Label row with one action at its right end, control, one line of hint or error. The label never wraps the control (R16).",
    files: [{ path: "registry/form-field/form-field.tsx", type: "registry:ui", target: "components/ui/form-field.tsx" }],
    dependencies: [],
  },
  {
    name: "settings-page",
    title: "Messer UI — settings page",
    description:
      "Paste's settings page as the block: eyebrow, mono count line, groups, rows with provenance (default / custom / env) and a fixed marker slot, and a bar that appears only while something is unsaved. Container-queried, so it fits a 440px panel without an override.",
    files: [
      { path: "registry/settings-page/settings-page.tsx", type: "registry:ui", target: "components/ui/settings-page.tsx" },
      { path: "registry/settings-page/settings-group.tsx", type: "registry:ui", target: "components/ui/settings-group.tsx" },
      { path: "registry/settings-page/settings-row.tsx", type: "registry:ui", target: "components/ui/settings-row.tsx" },
    ],
    dependencies: [],
  },
  {
    name: "copy-button",
    title: "Messer UI — copy button",
    description: "Icon-only copy control at a control height, accessible name, check mark for 1.5s after copying.",
    files: [{ path: "registry/copy-button/copy-button.tsx", type: "registry:ui", target: "components/ui/copy-button.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
].map((b) => ({ ...base, type: "registry:block", ...b }));

const recipeItems = [
  {
    name: "auth-card",
    title: "Messer UI — auth card",
    description:
      "The auth screen frame: no shell, one 380px column, mark above a bordered card, footer link row, error as a role=alert row. Login and signup share it.",
    files: [{ path: "registry/auth-card/auth-card.tsx", type: "registry:ui", target: "components/ui/auth-card.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "login-form",
    title: "Messer UI — login form",
    description:
      "Email + password, visibility toggle, pending spinner, autocomplete wired, no form library. onSubmit returns { error }; show 'Invalid email or password' and nothing more.",
    files: [{ path: "registry/login-form/login-form.tsx", type: "registry:ui", target: "components/ui/login-form.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "page-login",
    title: "Messer UI — login page",
    description:
      "app/login/page.tsx composing auth-card + login-form. Replace the fetch with your auth client. Vite: <Route path=\"/login\">; Astro: mount as an island.",
    type: "registry:page",
    files: [{ path: "registry/page-login/page-login.tsx", type: "registry:page", target: "app/login/page.tsx" }],
    registryDependencies: ["auth-card", "login-form"],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "error-state",
    title: "Messer UI — error state",
    description: "404 / 500 / not allowed: 64px mono code, title, description, one or two actions.",
    files: [{ path: "registry/error-state/error-state.tsx", type: "registry:ui", target: "components/ui/error-state.tsx" }],
    dependencies: [],
  },
  {
    name: "page-not-found",
    title: "Messer UI — not found page",
    description:
      "app/not-found.tsx rendering error-state; app/error.tsx wires the same block with a 500 and reset. Vite/Astro render error-state directly.",
    type: "registry:page",
    files: [{ path: "registry/page-not-found/page-not-found.tsx", type: "registry:page", target: "app/not-found.tsx" }],
    registryDependencies: ["error-state"],
    dependencies: [],
  },
  {
    name: "settings-section",
    title: "Messer UI — settings section",
    description:
      "One settings block: title, description, fields, sticky save bar with dirty state. The parent owns dirty; the section owns pending.",
    files: [
      { path: "registry/settings-section/settings-section.tsx", type: "registry:ui", target: "components/ui/settings-section.tsx" },
    ],
    dependencies: [],
  },
  {
    name: "panel",
    title: "Messer UI — panel",
    description:
      "The one detail panel. Scrim in its own portal, `side=\"auto\"` (right from 900px, bottom below), 280ms in / 180ms out on --ease with --shadow-pop, a drag handle whose gesture commits on distance or velocity, a sticky footer with the safe area, one 28px close control, and the panel does not steal focus into a tooltip. Extracted from the Messer Sound sheet the estate named as the reference; it replaces Messer Frame's 500ms stock shadcn sheet with a hand-written header.",
    files: [{ path: "registry/panel/panel.tsx", type: "registry:ui", target: "components/ui/panel.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "stat-strip",
    title: "Messer UI — stat strip",
    description:
      "A row of stats as one hairline grid: 1px gaps on --border, each cell a Stat, labels on the meta spec. The arrangement every app built by hand (and once at 9.5px, below the §19 floor).",
    files: [{ path: "registry/stat-strip/stat-strip.tsx", type: "registry:ui", target: "components/ui/stat-strip.tsx" }],
    dependencies: [],
  },
  {
    name: "header-actions",
    title: "Messer UI — header actions",
    description:
      "The shell's actions cluster: the settings gear with the canon's one selected treatment (accent tint + 2px leading rule + aria-current), the theme toggle, then page actions. Replaces the three different gear treatments the apps invented (filled, nav underline, inert).",
    files: [{ path: "registry/header-actions/header-actions.tsx", type: "registry:ui", target: "components/ui/header-actions.tsx" }],
    dependencies: [],
  },
  {
    name: "search-combobox",
    title: "Messer UI — search combobox",
    description:
      "A searchable single-select combobox: a 32px trigger showing the current choice opens a popover with a filter input and a listbox (arrow keys, Enter, Escape via Radix). Options carry a label, optional description, leading icon, disabled flag and an optional trailing action rendered outside the option button (e.g. an ellipsis menu); the footer slot may be a function of the current query (\"Create tag …\"). Named search-combobox so it never collides with an app's local `combobox.tsx` in the block gate.",
    files: [{ path: "registry/search-combobox/search-combobox.tsx", type: "registry:ui", target: "components/ui/search-combobox.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "icon-picker",
    title: "Messer UI — icon picker",
    description:
      "The full Phosphor catalogue as a searchable icon picker: a 32px square trigger opens a popover with a name filter and an 8-column grid, drawn from a lazy 1.2 MB JSON catalog (`@/lib/icon-catalog.json`, generated by `scripts/build-icon-catalog.mjs` / `npm run icons`). Exports `IconPicker`, `CatalogGlyph` and `loadIconCatalog`.",
    files: [{ path: "registry/icon-picker/icon-picker.tsx", type: "registry:ui", target: "components/ui/icon-picker.tsx" }],
    dependencies: ["@phosphor-icons/react"],
  },
  {
    name: "activity-calendar",
    title: "Messer UI — activity calendar",
    description:
      "A month grid (Monday first) with a built-in activity heatmap: seven columns of day buttons, heat from a 0–4 level per date mixed from --foreground over --surface so light and dark come for free. Today outlined, selected outlined twice, range endpoints outlined with a tinted span (rangeStart/rangeEnd/rangeHover + onHover), future days disabled, no date library.",
    files: [
      {
        path: "registry/activity-calendar/activity-calendar.tsx",
        type: "registry:ui",
        target: "components/ui/activity-calendar.tsx",
      },
    ],
    dependencies: [],
  },
  {
    name: "bar-chart",
    title: "Messer UI — bar chart",
    description:
      "A dependency-free vertical bar chart: one CSS column per bar, height a percentage of the largest value, bars in --foreground on a --border baseline, mono labels, each bar focusable with its value in a HybridTooltip plus a visually hidden table for screen readers.",
    files: [{ path: "registry/bar-chart/bar-chart.tsx", type: "registry:ui", target: "components/ui/bar-chart.tsx" }],
    dependencies: [],
  },
].map((b) => ({ ...base, type: "registry:block", ...b }));

const agentItem = {
  ...base,
  name: "messer-agent",
  type: "registry:item",
  title: "Messer UI — agent files",
  description:
    "AGENTS.md and MESSER.md for a consuming project: the rules an agent must follow, the commands it must run, and where deviations are recorded.",
  files: [
    { path: "registry/messer-agent/AGENTS.md", type: "registry:file", target: "~/AGENTS.md" },
    { path: "registry/messer-agent/MESSER.md", type: "registry:file", target: "~/MESSER.md" },
  ],
};

const brandItems = brands.map((b) => ({
  ...base,
  name: `brand-${b.project}`,
  type: "registry:theme",
  title: `Messer UI — ${b.title}`,
  description: `Accent and chart ramp for ${b.title}. Nothing else: radii, type and geometry come from messer-style.`,
  cssVars: { light: shadcnOnly(brandVars(b, "light")), dark: shadcnOnly(brandVars(b, "dark")) },
}));

const items = [
  styleItem,
  fontsItem,
  fingerprintItem,
  ...componentItems,
  ...blockItems,
  ...recipeItems,
  agentItem,
  ...brandItems,
];

write(
  "registry.json",
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "messer-ui",
      homepage: "https://github.com/jakobbjelver/messer-ui",
      items,
    },
    null,
    2,
  ) + "\n",
);

for (const item of items) write(`registry/${item.name}/registry-item.json`, JSON.stringify(item, null, 2) + "\n");

console.log(`theme.css + type.css written`);
console.log(`registry  ${items.length} items: ${items.map((i) => i.name).join(", ")}`);
for (const b of brands) {
  const l = b.accent.light, d = b.accent.dark;
  console.log(`  ${b.project.padEnd(14)} light ${l} fg ${accentFg(l)} · dark ${d} fg ${accentFg(d)}`);
}
