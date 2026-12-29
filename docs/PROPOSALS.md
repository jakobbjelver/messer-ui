# Proposals — changing the canon from an app

The canon is written by building apps with it. This file is for the moment an app discovers that the
canon is wrong, silent, or impossible to satisfy — which is the useful moment, and the one most easily
wasted.

## What arrives from an app

Three kinds, and they are not the same change:

| What the app found | What it becomes | Where |
|---|---|---|
| The canon says something, and the app cannot comply | a **sentence** — sharper, narrower, or an explicit override precedent | `canon/rules.md` §17 |
| The canon is silent on a surface every app builds | a **block** (and usually a sentence that names it) | `registry/<name>/` + `canon/rules.md` |
| The canon is right and a machine could prove it | a **rule** in the gate | `scripts/check.mjs` + `scripts/check-selftest.mjs` |

A proposal that is only a sentence ("we should use less mono") will be declined. A proposal that shows
the failing surface, the count, and the shape that was hand-rolled instead can be merged the same day.

## What a proposal must contain

1. **The surface.** A file and a line, or a route and a screenshot. Not a feeling.
2. **The measured cost.** "R5 failed five assertions per page on three pages" is a proposal. "The labels
   feel heavy" is a conversation.
3. **Why the canon, not the app.** What makes this general: a second app would hit it by construction.
4. **The shape.** The markup, the props, the class names — enough to build the block from.
5. **The rule id**, if a static check can see it. If it cannot, say so; that is how it becomes a
   selftest or a judgement rule instead of a dead sentence.

## The mechanics

```bash
# 1. the rule
edit canon/rules.md                      # the sentence, in its section; a cross-reference to the app pattern

# 2. the block, if the rule has a shape
registry/<name>/<name>.tsx               # the component, tokens only, no hex, no radius
registry/<name>/registry-item.json       # shadcn item: files + target
edit scripts/build-registry.mjs          # the item list is hand-maintained; registry.json is generated

# 3. the gate, if it is static
edit scripts/check.mjs                   # fail() for a real defect, warns.push() for a smell
edit scripts/check-selftest.mjs          # prove it fires — a gate that cannot be shown failing is not a gate

# 4. ship it
npm version minor --no-git-tag-version
npm run build                            # registry.json + packages/css/*
npm run check                            # brand, build, sink, conformance, selftest

# 5. the apps that copy the canon
for app in …; do node scripts/install.mjs --app "$app" --brand <brand> --dir <dir>; done
node scripts/blocks.mjs                  # divergences: an installed copy that no longer matches
```

Step 5 is the one that is forgotten. `theme.css` carries the canon version in its header, and the gate
compares it to `package.json`: a bump without a re-install warns in every app. That warning is the
alarm, not noise.

## The three enforcement levels

- **Static** (`check.mjs --app`): imports, hex literals, `<select>`, radius, a control inside a
  `<label>`. Cheap, and it runs in CI on every app.
- **Runtime** (`check.mjs --url`, `app-conformance`): measured type, spacing, contrast, states, per route
  and per theme. Expensive, and it catches what markup cannot say.
- **Judgement** (canon prose): whether a page reads as an instrument. No check, and that is fine — but
  the sentence must be specific enough that two people would agree on a violation.

Put the rule at the cheapest level that can see it. A rule that needs a browser to catch a regex problem
makes the suite slow and the failure confusing.

## What the first full round taught

From a project that shipped a settings system, an installable surface and a public release in one pass:

- **A canon rule can be unsatisfiable in app chrome.** The meta-label recipe (mono caps) is right for
  eyebrows and table heads, and wrong for a form's field labels, which the canon already said were sat
  in prose. A UI built on the recipe drifted into using it for both. The fix was not to relax R5 — it was
  to add a sentence about *which* labels are meta (canon §5 now carries it, and a `form-field` block
  exists so the right shape is the easy one).
- **A block can block the shape a page needs.** `settings-section` rendered a save bar whenever it had an
  action, which made a page-level bar impossible — so the app hand-rolled the page. The block gained
  `bar={false}` and a `settings-page` block appeared. Lesson: a block that owns a *page* concern should
  accept that the page owns it.
- **A bug that only exists on a phone will not be caught by Chromium automation.** A `<button>` inside a
  `<label>` fired on any tap in the row; every desktop click looked right. That is now R16, static and
  proven by a throwaway fixture.
- **Registry blocks have no typecheck.** `blocks.mjs` compares installed copies; nothing compiles a block
  that no app has installed. New blocks were proven by copying them into an app and running `tsc` by
  hand. Until `npm run check` compiles the registry, treat a new block as untested.
- **Copies drift.** A one-line comment change in a block reached three apps and was then edited in one.
  The gate caught it, but only when someone ran `blocks.mjs` — run it after any install, not only before
  a release.

## Checklist

- [ ] The surface is named, with a file and a line.
- [ ] The cost is measured.
- [ ] The rule sits at the cheapest enforcement level that can see it.
- [ ] A block exists if the rule has a shape — and it compiles (copy it into an app and run `tsc`).
- [ ] The selftest proves a new static rule fires.
- [ ] `canon/rules.md` names the block or the standard section it pairs with.
- [ ] Version bumped, `npm run build` run, `npm run check` green.
- [ ] `install.mjs` run in every app; `blocks.mjs` reports no divergence.

## The 2026-12-14 round — what mining the sessions found

The remarks corpus (`~/Scripts/remarks/remarks.py`) found three gaps that the canon could not see,
because they were not rule violations: the block existed and the app had rebuilt it. Each is written
in the required shape and sits at the cheapest level that can see it.

### P1 — `hybrid-tooltip`: a press-only `InfoTip`

- **Surface.** `messer-frame` `web/app/src/components/info-tip.tsx` and `messer-host`
  `web/app/src/components/info-tip.tsx`; both apps also install `hybrid-tooltip`.
- **Measured cost.** 2 apps × 1 component, each a full copy of the tip (trigger, dismiss, a11y).
  Frame's reason is canon §15 verbatim: inside a key panel the hover-driven tip opens while the
  pointer travels to a key. Host's reason is the prop API: its rows need `label`, `body` and `align`,
  the block only takes `children`.
- **Why the canon.** Every overlay with keys (a remote, a console face, a deck) needs the press-only
  tip; the canon already says so and the block cannot express it. A second app is the threshold, and
  there are two.
- **Shape.** `InfoTip` gains `mode?: "hover" | "press"` (default `hover`), and accepts
  `{label, body, align}` as well as `children`. `press` renders a controlled `Tooltip` whose trigger
  toggles on press only, dismissing on outside press and Escape; the trigger stays a 28 px control
  (R10). Frame keeps its §17 remote untouched and deletes the local file.
- **Rule id.** §15 (tips); R10 for the trigger height. Static part: R17 already fails the undeclared
  copy.

### P2 — `page-not-found`: eleven hand-built copies

- **Surface.** `swipe`, `portal`, `ai-router`, `transcode`, `paste`, `warden`, `crate`, `llm`, `host`,
  `actions`, `frame` — each `pages/not-found.tsx` (the census lists the files).
- **Measured cost.** 11 implementations of one page; the scorecard prints them as *page shapes*. Two
  of them show a different back affordance than the block's.
- **Why the canon.** A 404 is the page every app has and no user should recognise as a different
  product. This is the "common elements look different every time" defect in its purest form.
- **Shape.** No new code: install `page-not-found`, keep the route file to a two-line re-export, and
  let the app's `NotFound` data (the route it suggests) come through props.
- **Rule id.** R17 page shape (warn today; fail when the count reaches zero).

### P3 — `settings-page`: a page-level `section` slot

- **Surface.** `frame`, `host`, `paste`, `warden` settings pages, all hand-built rows.
- **Measured cost.** 4 apps; frame's page is 4 raw controls plus a private `set-input`/`switch-canon`/
  `env-chip` vocabulary, and at 390 the read-only values render as disabled-looking inputs.
- **Why the canon.** `settings-page` owns one page-level Save and a row model; frame's page embeds two
  profile editors below the rows, which the block has no slot for, so the agent rebuilt the rows
  instead of the slot. The second app hit it too (host's boot-only groups).
- **Shape.** `settings-page` accepts `children` after its groups (a "below the page" slot that the
  sticky Save bar ignores), and `settings-row` accepts a `readOnly` kind that renders a text value
  instead of an input.
- **Rule id.** §22; R17 page shape.
- **Resolved in 2.10.1.** `settings-page` was rebuilt from this page (eyebrow, mono count line,
  `settings-group`, the fixed `Default`/`Reset` marker slot, a bar only while dirty, container-queried
  layout, `readOnly` rows, and a `hint` for a locked row). Messer Paste was rebuilt on the block and
  proved on the running app: 30 rows / 6 groups / 4 env chips, and one edit raises the bar with one
  UNSAVED chip and one RESET in the slot. Frame, host and warden remain on their hand-built pages —
  the Warden row lists them.

A proposal is not applied by the app that found it. Each becomes a Warden row (`ui:messer-ui:<slug>`)
and lands here with the app's `pendingContributions` entry pointing at it, so the debt is visible
until the block ships and the local file is deleted.

## The 2.10.0 round — the pattern tier

Three findings from one estate sweep, all of the same kind: the rule existed, the *arrangement* did
not, and nothing measured it.

- **A sheet is a pattern, not an atom.** `panel` is extracted from the Messer Sound sheet (280 ms in,
  180 ms out, scrim in its own portal, `side="auto"`, drag handle, sticky footer, one 28 px close).
  Messer Frame's was the stock atom at 500 ms with a hand-written header — and `states.json` already
  capped motion, but only an *open* overlay is measurable at runtime. That is now R24, static:
  `duration-500` in a sheet/dialog fails at build time. The cap is `motion.overlayDurationMaxMs` (280)
  because the reference implementation measured 280, not the 240 that governs general transitions.
  **The canon had two answers and no way to say which applied.**
- **A stats row is a pattern.** `stat` existed in 7 apps and the *strip* in none — Sound hand-built
  `.statstrip` with 9.5 px labels, below the §19 floor. `stat-strip` is the arrangement.
- **The gear is a pattern.** `AppShell.actions` is a raw node, so three apps drew three selected
  states. `header-actions` is the one treatment (accent tint + 2 px rule + `aria-current`).

The instruments that make the next one visible before Jakob is:

| Gate | What it proves |
|---|---|
| `typecheck-blocks.mjs` | a block nobody installed still compiles. It found a real defect on its first run: `login-form` narrowed a `void | { error }` union with `?.`, which no app had type-checked. |
| R23 (`check.mjs`) | an overlay atom composed by hand names the pattern it should have used. |
| R24 (`check.mjs`) | a closed overlay's duration class, at build time. |
| R25 (`app-conformance`) | mono share and long-copy counts per route, against `canon/budgets.json`, ratcheted by `uiBaseline`. |
| R26 (`app-conformance`) | layout shift per route, and the element that moved. |
| `canon-coverage.mjs` | the 37 arrangements the estate still builds by hand: 11 stat strips, 10 panels, 7 confirm dialogs, 5 header clusters, 4 settings pages. |
| `shadcn-sync.mjs` | every upstream component has a verdict: 42 adopted, 9 queued, 4 replaced, 8 deferred, 2 to review, 0 unadvised. |

One trap found and closed while measuring: `check.mjs --app <missing dir>` walked nothing and
reported green. A gate that passes on a path that does not exist is worse than no gate; it now exits 1.

Version: 2.10.0. `npm run check` green, `selftest 18/18`, `typecheck-blocks 34/0`, `shadcn-sync 0 unadvised`.

## The 2026-12-29 round — a declared §17 exemption

### P1 — `messer-news` `.k-label`: a caps sans label on the paper (R5)

- **Surface.** `messer-news` `web/src/styles/paper.css:104-112` — `.k-label` is Golos (`--sans`)
  600, 11px, tracking `.09em`, uppercase. It is every eyebrow, section head and byline separator
  on `/`, `/e/$date`, `/ledger/$date` and `/print/$date`.
- **Measured cost.** `app-conformance --url http://127.0.0.1:3010/` reports 142 R5 failures on `/`:
  the probe asserts 10.5px, JetBrains Mono, uppercase, `.1em`, weight 500 — five assertions per
  label — and every eyebrow on the edition front and the ledger sheets misses all five.
- **Why the canon.** §17 already names News's kicker "cut harder than the canon label" as a
  standing precedent, but the rule stays prose: the R5 probe cannot see a declared override, so a
  declared departure reads exactly like an undeclared one. On a paper a caps label is a heading,
  not a machine id, and any document-shaped app (a deck, a print sheet) meets the same wall.
  `messer-news` declares it in its own `MESSER.md` §17 (2026-12-29), scoped to the paper's
  eyebrows and sheets, exit: drop when `.k-label` moves to the meta spec or the canon admits a
  caps sans label.
- **Shape.** The R5 meta-label probe honours a §17 declaration the way it already honours a
  `data-device-object` subtree: an app whose `MESSER.md` §17 names the label class and its rule
  is measured against the declared spec (caps sans, 11px/600, `.09em`) instead of the mono spec —
  or the canon admits a document-surface label as a second allowed label, which a literal probe
  can read.
- **Rule id.** R5 (app-conformance meta-label probe, `scripts/app-conformance.mjs:610-616`); the
  override itself is declared in `messer-news/MESSER.md` §17, not a canon change.
