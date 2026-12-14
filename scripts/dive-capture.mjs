// Capture every view of an app, two widths, both themes — the dive's evidence, on disk.
//
//   node scripts/dive-capture.mjs --base http://127.0.0.1:3017 --label frame \
//     --routes "/,/library,/activity,/settings,/ui" --out ~/Artifacts/rotation/messer-ui-conformance/shots
//
// The nightly dive used to leave its screenshots in /tmp (the news dossier says so), which means the
// only record of what was looked at was a sentence in a dossier. This writes the pictures beside the
// dossier, names them deterministically, and prints an index with the measurements that a screenshot
// cannot show: document width (the §16 phone fail), console errors, the title and the h1.
//
// It does not judge. It is the camera; `app-conformance` is the ruler and the dossier is the verdict.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const flag = (name, fallback = "") => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? args[i + 1] : fallback;
};

const base = flag("base").replace(/\/$/, "");
if (!base) {
  console.error("dive-capture: --base is required (the running app, e.g. http://127.0.0.1:3017)");
  process.exit(1);
}
const label = flag("label", "app");
const routes = flag("routes", "/").split(",").map((r) => r.trim()).filter(Boolean);
const out = path.resolve(flag("out", path.join(process.env.HOME ?? "", "Artifacts/rotation/shots")), label);
const widths = flag("widths", "1440,390").split(",").map(Number);
const themes = flag("themes", "light,dark").split(",").map((t) => t.trim()).filter(Boolean);
const wait = Number(flag("wait", 900));
const full = args.includes("--full-page");

function loadPlaywright() {
  const roots = [
    path.join(ROOT, "node_modules"),
    process.env.PLAYWRIGHT_PATH,
    path.join(process.env.HOME ?? "", "Repos/messer-agent/node_modules"),
    path.join(process.env.HOME ?? "", "Repos/hermes-agent/node_modules"),
  ].filter((p) => p && fs.existsSync(p));
  for (const root of roots) {
    try {
      return require(require.resolve("playwright", { paths: [root] }));
    } catch {}
  }
  throw new Error("playwright not found");
}

const slug = (r) => (r === "/" ? "root" : r.replace(/^\//, "").replace(/[/?&=]+/g, "-").replace(/-+$/, "")) || "root";

fs.mkdirSync(out, { recursive: true });
const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const rows = [];

try {
  for (const width of widths) {
    for (const scheme of themes) {
      const context = await browser.newContext({
        viewport: { width, height: width < 600 ? 844 : 900 },
        deviceScaleFactor: 1,
        colorScheme: scheme,
        hasTouch: width < 600,
        isMobile: width < 600,
      });
      // The canon's dark tokens hang off `.dark`; an app's pre-paint script usually reads localStorage.
      // Set every spelling the estate uses, then force the class after load. `emulateMedia` alone
      // leaves a `.dark`-themed app light and the screenshot comes out washed out.
      await context.addInitScript((theme) => {
        try {
          for (const key of ["theme", "messer-theme", "vite-ui-theme", "color-scheme"]) localStorage.setItem(key, theme);
        } catch {}
      }, scheme);

      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
      page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));

      for (const route of routes) {
        const url = `${base}${route.startsWith("/") ? route : "/" + route}`;
        errors.length = 0;
        const res = await page.goto(url, { waitUntil: "networkidle", timeout: 45000 }).catch((e) => e);
        if (scheme === "dark") {
          await page.evaluate(() => {
            document.documentElement.classList.add("dark");
            document.documentElement.setAttribute("data-theme", "dark");
          }).catch(() => {});
        }
        await page.waitForTimeout(wait);
        const metrics = await page.evaluate(() => ({
          title: document.title,
          h1: document.querySelector("h1")?.textContent?.trim().slice(0, 80) ?? "",
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          bodyText: (document.body.innerText || "").length,
        })).catch(() => ({}));
        const file = path.join(out, `${slug(route)}-${width}-${scheme}.png`);
        await page.screenshot({ path: file, fullPage: full }).catch(() => {});
        rows.push({
          route, width, theme: scheme,
          status: res && typeof res === "object" && "status" in res ? res.status() : null,
          file: path.relative(out, file),
          ...metrics,
          errors: [...new Set(errors)].slice(0, 4),
        });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}

const md = [
  `# Dive shots — ${label}`,
  "",
  `${rows.length} captures · ${base} · widths ${widths.join("/")} · themes ${themes.join("/")}`,
  "",
  "| Route | W | Theme | Status | Width | Text | File |",
  "|---|---|---|---|---|---|---|",
  ...rows.map((r) => `| \`${r.route}\` | ${r.width} | ${r.theme} | ${r.status ?? "—"} | ` +
    `${r.scrollWidth ?? "?"}/${r.clientWidth ?? "?"}${r.scrollWidth > r.clientWidth ? " **overflow**" : ""} | ` +
    `${r.bodyText ?? "?"} | ${r.file} |`),
  "",
  ...rows.filter((r) => r.errors?.length).flatMap((r) => [
    `**Console — \`${r.route}\` ${r.width}/${r.theme}**`,
    ...r.errors.map((e) => `- ${e}`),
    "",
  ]),
];

const index = path.join(out, "index.md");
fs.writeFileSync(index, md.join("\n") + "\n");
const overflow = rows.filter((r) => r.scrollWidth > r.clientWidth);
const noisy = rows.filter((r) => r.errors?.length);
console.log(`dive-capture  ${rows.length} captures → ${out}`);
console.log(`  index  ${index}`);
if (overflow.length) console.log(`  ! ${overflow.length} capture(s) wider than the viewport: ${[...new Set(overflow.map((r) => r.route))].join(", ")}`);
if (noisy.length) console.log(`  ! ${noisy.length} capture(s) with console errors: ${[...new Set(noisy.map((r) => r.route))].join(", ")}`);
