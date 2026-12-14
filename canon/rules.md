# The ten rules

The fingerprint. A project may look like itself; it may not look like a different family. Anything a
project is allowed to choose is listed under §14; a declared override (§17) is the only other way out.
Everything here is fixed.

**Review rules.** The paragraphs marked *(review rule)* in §10, §12, §16, §20, §21 and §22 are the current
layout, copy and navigation checklist. They are queued for the next canon revision and do not change
the canon version yet.

## 1. Square corners

`border-radius: 0` on every surface, control, chip, panel and overlay. The whitelist is short and
exhaustive: avatars, status dots, slider thumbs, and the dot on a toggle. There is no "slightly
rounded" — the scale is zeroed, so `rounded-lg` and `var(--radius)` both resolve to 0.

*Forbids:* pills, lozenges, rounded cards, rounded inputs, rounded badges, "soft" anything.

## 2. Hairline borders, no depth except overlays

1px `--border` separates things. Shadows exist only for things that float above the page: dialog,
drawer, popover, dropdown, tooltip (`--shadow-pop`). No gradients, no glass, no backdrop-filter except
an overlay scrim.

*Forbids:* `shadow-sm` on cards, neumorphism, glow, coloured borders as emphasis (use weight,
placement or an icon instead).

## 3. Mono is the machine voice

JetBrains Mono for h3–h6, labels, numbers, IDs, timestamps, table headers, code, keyboard hints.
Machine-generated or machine-consumed text is monospaced; that is how a glance tells data from prose.

**Mono is a minority voice.** This rule fixes *what* is machine text, not how much of a screen may be.
Golos carries the majority of the visible text — prose, buttons, field labels, empty states, values.
Mono is the register for numbers, IDs, timestamps, code, meta labels and h3–h6: the texture that makes
an instrument scannable. A page whose body, controls and labels are all mono has stopped being an
instrument and become a terminal.

## 4. Golos is the human voice

Golos Text for h1–h2, body copy, buttons, form values, descriptions, empty states. If a human writes
it or reads it as language, it is Golos.

Golos has **no italic** (variable 400–900). Do not use `<em>` in UI copy; use weight or a leading
marker. Heading voices are applied globally in `messer.base`, not per component:

```css
h1, h2 { font-family: var(--font-sans); letter-spacing: -.02em }
h3, h4, h5, h6 { font-family: var(--font-mono) }
```

## 5. One label style — for meta, not for fields

**Meta label:** 10.5px mono, uppercase, `letter-spacing: .1em`, weight 500, `--text-3`. Used for
section eyebrows, table headers, stat captions, column heads, breadcrumbs. There is exactly one of
these — no second size, no sentence-case variant.

**Field label:** sentence-case sans, 14px/500, `--text`. A field label is read immediately before
typing, so it stays in the human voice and keeps its case; all-caps there measurably slows scanning
and shouts in a form with a dozen rows.

The distinction is the rule: *meta* text is mono-caps, *form* text is prose. Both are fixed — a
project may not invent a third label style.

**One action may sit on the label row,** right-aligned, when it belongs to the field rather than to
the page: `Generate` beside `Password`, `Reveal` beside a secret. It is a sibling of the label, never
inside it and never inside the input — a control inside a `<label>` is activated by any tap in the row
(rule 16 of the gate, `form-field` block).

## 6. Tabular numbers

`font-variant-numeric: tabular-nums` on all data text, and right-alignment for numeric table columns.
Numbers that do not line up are a bug, not a preference.

## 7. One accent per project

Exactly one accent, supplied by `brand-<project>`. Everything else is neutral. The accent is used
for: primary action, active nav, focus ring, selection, the "current" state, chart series 1.
It is not used for: status, decoration, headings, large backgrounds, or a second brand colour.

If you need a second colour you need either a status colour (§8) or a neutral step.

## 8. Status is icon + label

Success, warning, danger and info always render as an icon **and** a word. Colour reinforces; it never
carries the meaning alone. This is why an accent may sit near a status hue without breaking anything
(request-games' green is 5° from success — allowed, because status is never colour-only).

Status hues are fixed and independent of the accent: danger 25°, warning 75°, success 150°.

## 9. Phosphor icons

`@phosphor-icons/react` (port 1) or the generated SVG sprite (port 2), `weight="regular"`,
`currentColor`, 16px default, 14px in compact rows, 20px in navigation. No mixing icon families, no
filled/duotone as decoration, no emoji as icons.

**Fill is state, never decoration.** One family draws both: an icon is `regular` unless it is showing
something the user has set or is looking at — a selected tab, a liked heart, a rating star, a saved
bookmark. `weight="fill"` is the only permitted second weight; duotone, bold and thin are not.
`messer-swipe`'s deck tabs (`CardsThree`, `Heart`) and its mark are the standing example.

The app-level exception mechanism still exists (`iconFamily` in `scripts/apps.json`, enforced by
`check` in both directions), but no brand declares one: `messer-swipe` dropped Lucide in 2.4.0.

| Lucide | Phosphor | | Lucide | Phosphor |
|---|---|---|---|---|
| `Trash2` | `Trash` | | `Loader2` | `CircleNotch` |
| `Settings` | `Gear` | | `RefreshCw` | `ArrowsClockwise` |
| `Search` | `MagnifyingGlass` | | `Check` | `Check` |
| `X` | `X` | | `Plus` | `Plus` |
| `AlertTriangle` | `Warning` | | `ChevronDown` | `CaretDown` |
| `Cloud` | `Cloud` | | `Save` | `FloppyDisk` |
| `Sun` / `Moon` | `Sun` / `Moon` | | `MoreHorizontal` | `DotsThree` |
| `Play` / `Pause` | `Play` / `Pause` | | `ExternalLink` | `ArrowSquareOut` |
| `ChevronRight` | `CaretRight` | | `Circle` | `Circle` |
| `Clock` | `Clock` | | `Calendar` | `CalendarBlank` |
| `Download` | `DownloadSimple` | | `Upload` | `UploadSimple` |
| `Info` | `Info` | | `LogOut` | `SignOut` |
| `ArrowUpDown` | `ArrowsDownUp` | | `Filter` | `Funnel` |
| `Menu` | `List` | | `Home` | `House` |
| `User` | `User` | | `Users` | `Users` |
| `Eye` / `EyeOff` | `Eye` / `EyeSlash` | | `Copy` | `Copy` |
| `Link` | `Link` | | `Lock` | `Lock` |
| `Star` | `Star` | | `Heart` | `Heart` |
| `Music` | `MusicNotes` | | `Film` | `FilmStrip` |
| `Image` | `Image` | | `File` | `File` |
| `Folder` | `Folder` | | `Server` | `HardDrives` |
| `Zap` | `Lightning` | | `Wifi` | `WifiHigh` |
| `Volume2` | `SpeakerHigh` | | `VolumeX` | `SpeakerSlash` |
| `Dices` | `DiceFive` | | `Rewind` | `Rewind` |
| `HardDrive` | `HardDrives` | | `HeartOff` | `HeartBreak` |
| `Library` | `Books` | | `Tv` | `Television` |
| `WifiOff` | `WifiSlash` | | `TrendingUp` | `TrendUp` |
| `RefreshCcw` | `ArrowsCounterClockwise` | | `RotateCcw` | `ArrowCounterClockwise` |
| `GalleryHorizontalEnd` | `CardsThree` | | `Share2` | `ShareNetwork` |
| `SlidersHorizontal` | `SlidersHorizontal` | | `Sparkles` | `Sparkle` |
| `OctagonX` | `XCircle` | | `UserX` | `UserMinus` |

Extend the table when you hit a new icon; do not invent a second family.

## 10. Three control heights

28 (`sm`) / 32 (default) / 36 (`lg`). Row heights 32 (`row-sm`) / 36 (`row`). Density is chosen per
surface from these three values — not by inventing a fourth height or by scaling padding ad hoc.

Toggles sit outside the scale: a switch is an 18 px track (32 px wide), a checkbox 16 px, in every
port. They are geometry, not density, and `check` excludes `role=switch|checkbox|radio|slider` from
the control-height sweep.

Width is not density — the page's measure and gutter live in §16.

**A button beside an input is the input's height — 32.** `sm` (28) is a toolbar or compact-row action,
never a form row: a 28 px Add beside a 32 px field reads as a mistake because it is one. A button whose
label becomes a progress label (`Verify` → `Verifying…`) keeps its width; the row must not reflow.
*(review rule)*

---

## 11. Interaction states

Rules 1–10 fix how a surface *looks at rest*. These fix what it does when touched. Every port measures
them; `canon/states.json` is the machine copy of this table.

| State | Spec |
|---|---|
| hover | exactly one surface step (`surface` → `surface-2`), `--dur-fast` (120 ms), no shadow, no scale, no movement. **Only on an element that is clickable — hover is a promise.** |
| focus-visible | 2 px `--ring`, 2 px offset, square. Never removed, never replaced by a border. |
| active | the hover step. No press animation, no transform, no colour change. |
| selected | 8–10 % accent tint + a 2 px accent rule (left in a sidebar, bottom in a topbar). Never a filled accent row. |
| disabled | text at 40–50 % opacity, no hover state, `aria-disabled` — not `pointer-events: none`, so it stays focusable and announced. |
| loading | one loader mark (`loader` block) in the exact region the content will fill, its height reserved. A spinner only inside the control that was pressed. Never a skeleton: a grey copy of the layout is wrong the moment the content differs. |

Transitions use `--dur-fast` and `--ease`; only `background-color`, `border-color`, `color`, `opacity`
and `transform` may animate. `prefers-reduced-motion: reduce` removes all of it. A hover that changes
layout is a bug, not a flourish.

**Motion budget.** A hover is a `--dur-fast` (120 ms) surface step, and `states.json` allows 200 ms of
tolerance for it. Everything else — a progress fill, a panel fading in — may take up to `--dur-slow`
(240 ms) and no longer; `states.json`'s `motion.durationMaxMs` is that number, and it is the one a
checker reads. The hover budget is not a global ceiling: applying it to every transition failed the
canon's own `.m-progress`.

## 12. Copy

The system does not own a voice, but it owns the small words that appear in every app.

- **Say less.** A control says what it does; a screen does not explain itself. If a sentence is
  genuinely needed — a first-time reader needs the why, not every reader — put it in a
  `HybridTooltip` (hover on a pointer, tap on touch). No helper paragraph under a heading, no caption
  under a caption. Minimal is the default; text is the exception.
- **One fact, printed once.** A number belongs to the control that owns it, not to that control and
  the heading above it: a project's count on its filter chip and again in the strip under it is the
  same number twice, one line apart. The same goes for a value repeated down every row of a list the
  list is already scoped by — when the scope names the project, the rows do not need a project column.
  Redundancy reads as two facts that happen to agree, which is exactly how a reader learns to distrust
  both.
- **One fact, printed once — across pages too.** A value that has an owner does not get a second home:
  a version string lives on the page that owns it, never on two pages; a list visible on the same
  screen is its own summary, so do not add a count/table/paragraph that restates it; and an exact
  read-only value (the assembled prompt) is not paired with a prose preview of itself. *(review rule)*
- **Counted nouns are pluralised, never abbreviated with `(s)`.** Write `1 note` / `2 notes`,
  `0 added` / `1 added`, with a shared `plural(n, one, many)` helper; `note(s)`, `file(s)` and
  `finding(s)` are a visible failure of the copy, not a shorthand. A zero is omitted from a
  change sentence rather than printed as `0 added · 0 removed · 0 moved`. *(review rule)*
- **A sentence a first-time reader needs is an `InfoTip`, not standing copy.** The standard 28px
  `Info` trigger opens the family tooltip on a pointer and its popover on touch; the hint sits beside
  the label or field it explains. A paragraph under a card heading explaining the card is the
  defect this rule exists to remove. *(review rule)*
- **Verbs.** `Save`, `Cancel`, `Delete`, `Create`, `Retry`. Not `Update` for a save, not `Apply`, not
  `Submit`, not `OK` in a destructive dialog.
- **Empty state.** What this is, why it is empty, one action. No illustration required.
- **Error.** What happened, then what to do. No blame, no "Oops", no exclamation marks. Auth never
  enumerates accounts: "Invalid email or password" for both a wrong address and a wrong password.
- **Confirmation.** Name the object and the count — "Delete 3 requests?", never "Are you sure?".
- **Dates and numbers.** Absolute date in `data-tip`, relative in the label; numbers are tabular (rule 6).
- **Disabled says why.** A disabled control carries one sentence, below itself, naming what would
  enable it. A control that greys out with no reason is indistinguishable from a bug. If the reason
  is a feature this build does not have, the control is not there at all.
- **No vocabulary for absent features.** Copy may only name what this deployment has: a note about
  public pastes in a build without public links is a sentence about nothing, and the reader will look
  for the feature.
- **Case.** Sentence case everywhere except the meta label (rule 5).

## 13. The mark

Every project has one mark, generated from its brand file — never drawn by hand.

- Square, monochrome: an ink box with a paper glyph. The box is `--foreground`, the glyph is
  `--background`; inverted for dark surfaces.
- Glyph = 75 % of the box (24 px in 32, 48 px in 64), centred. The mark is a silhouette: Phosphor
  **`fill`**, or Lucide **`stroke`** at the app's declared icon family (§9). Rule 9's UI weight is
  not the mark's weight.
- Never the accent (rule 7: the accent is a signal, not decoration), never a gradient, never rounded.
- One glyph per project, chosen in `brand/<project>.json`. `npm run marks` emits favicon, dark
  favicon, apple-touch icon, OG image and a hash manifest; `brand:check` fails when they are stale.

The mark is the only place a project's identity may be a picture. Everything else is type, space and
one accent.

**The header carries the glyph, not the plate.** A shell's identity slot (`AppShell.brand.mark`) is the
project's Phosphor glyph, 20 px, `--foreground`, beside the wordmark — one icon. The plate is the
favicon, the apple-touch icon and the OG image; at 20 px inside a 48 px bar it reads as a second, boxed
logo competing with the name, and the family then looks like two families (portal, crate, host, lists
and ai-router drew the plate while transcode, gura and news drew the glyph). Pass
`<FilmSlate weight="fill" />`, never `<img src="/favicon.svg">` — `app-conformance` and `blocks` fail on
an `<img>` in the brand slot.

## 14. What a project may choose

| Variable | Fixed | Chosen |
|---|---|---|
| Type families | ✓ Golos + JetBrains Mono | |
| Corner radius | ✓ 0 | |
| Icon family | ✓ Phosphor, fill only for state (§9) | |
| Label style, density, motion | ✓ | |
| Accent hue | | ✓ `brand-<project>.json` |
| Chart ramp | derived from the accent | ✓ derived |
| Logo, illustration, imagery | | ✓ must read as a mark, not a UI colour |
| Layout, shell, navigation shape | | ✓ within §1–§10 and §16 |
| Copy voice | | ✓ (this is not a voice-and-tone system) |

The accent hue (one — a neutral accent is a valid choice and is what `messer-swipe`, `portal` and
`studio` use), its mark glyph and glyph source, the shell variant (`sidebar` / `topbar` / `none`) and
its own layout inside the page. Everything in §1–§13 is fixed, including the icon family unless §9
records the exception.

Two shell-less shapes are sanctioned, and neither is drift: an **overlay** mounted inside another
app's page (Studio — no shell, no topbar, its own scoped sheet) and an **immersive** surface that has
no chrome of its own (swipe's deck, `variant: none`), which carries the theme control in its settings
instead of in an `actions` slot. Every other surface takes a shell, and its header row follows §16.

## 15. Never a native dropdown or tooltip

A `<select>` opens an OS menu: it ignores the theme, the type scale and the control height, and it
looks like a different application. Use the `Select` block (Radix `@radix-ui/react-select`) for every
chooser, including sort and filter controls. The trigger keeps the §10 control chrome; the menu is a
flat `--surface` panel with `--surface-2` highlight and a check on the current item.

`scripts/check.mjs` fails the static pass on a `<select` in app source. A styled native control is
still a native control — restyling the closed box does not fix the menu.

A `title` attribute is the same mistake one level down: the browser draws that tooltip with its own
font, its own delay and its own colours, it is the one surface on a page that cannot follow the theme,
and it opens from hover alone — never from the keyboard, never on touch. **Never `title=`.** A control
that needs a sentence carries `data-tip`: the `HybridTooltip` block in port 1, and the shared
`page/tip.js` beside the block in a generated document (hover on a pointer, tap on touch, focus from the
keyboard, Escape or a scroll to close). `scripts/page-check.mjs` fails any generated document that
carries a `title` attribute, so the rule cannot rot quietly. A `<title>` element inside an `<svg>` is
accessible markup, not a tooltip, and stays.

## The accent contract

- Light mode accent: `L ≤ 0.55` (white or near-black foreground must clear 4.5:1).
- Dark mode accent: `L ≥ 0.62` (it must read against a near-black surface).
- `accentFg` is **computed** (white vs `#0a0a0a`, whichever contrasts more) — never hand-picked.
- Chart ramp: five steps of the accent's hue at L .82/.70/.58/.46/.34 (light) and .86/.74/.62/.50/.38
  (dark). Achromatic brands borrow hue 205 (the family signal hue) at low chroma.
- Categorical ramp: six steps — the accent followed by five neutrals, or six neutrals when the accent
  is achromatic. Series are told apart by chroma and hue first, lightness second; never a rainbow.
- `npm run brand:check` asserts all of it and exits 1 on failure.

## Capability matrix

| Component | Port 1 (React) | Port 2 (atoms) | Notes |
|---|---|---|---|
| Button, Input, Textarea, Checkbox, Radio, Switch | ✓ | ✓ | |
| Select | ✓ | ✗ | Radix `@radix-ui/react-select` (the shadcn primitive), never a native `<select>` — see §15 |
| Field / label / hint / error | ✓ | ✓ | |
| Badge, StatusBadge | ✓ | ✓ | icon + label, always |
| Card / panel, PageHeader, EmptyState | ✓ | ✓ | |
| Table, DataRow, Pagination | ✓ | ✓ | |
| Tabs | ✓ | ✓ link-based | no JS tab widget, use navigation |
| Alert, Kbd, Avatar, Progress, Skeleton, Separator | ✓ | ✓ | avatar is the one circle |
| Dialog / AlertDialog | ✓ | ✗ | port 2 may use native `<dialog>` if it must |
| Drawer / Sheet | ✓ | ✗ | this is the line: a project that needs a drawer becomes port 1 |
| Popover, Dropdown, Tooltip, HoverCard | ✓ | ✗ | native `popover` attribute allowed for simple cases |
| Command palette, Combobox, DatePicker, DataTable | ✓ | ✗ | |
| Form field (label row, one action, hint/error) | ✓ | ✗ | `form-field` block, §5 |
| Settings page (one save, provenance rows) | ✓ | ✗ | `settings-page` block, §22 |

**Port 2 is frozen.** It ships atoms only — no new `.m-*` recipes, no new templates, no shell work and
no new fixtures. Security and correctness fixes only. The exit condition is the one line that ends the
port: request-games becomes a port-1 app, and port 2's build pipeline is deleted. Until then the port
is kept alive, not developed.

Port 3 (SwiftUI/Flutter) is a lookalike: it consumes `canon/tokens.json` and must match
`fixtures/kitchen-sink.html` visually. No component code is shared and none is expected to be.

## 16. Layout — one width, one gutter

Every screen picks **one** container stop. A page never hand-writes a `max-w-*`, and never carries two
widths at once (a nested narrower strip under a wider container is a bug, not a hierarchy).

| stop | token | width | use |
|---|---|---|---|
| `default` | `--shell` | 1152 px | app screens and dashboards |
| `narrow` | `--shell-narrow` | 896 px | single-column reading and forms |
| `wide` | `--shell-wide` | 1440 px | data tables and boards only |

- **Gutter** `--page-pad` (32 px) at `md` and up, 16 px below; vertical rhythm `py-6 md:py-10`.
- **A version string is not navigation.** The header holds identity, navigation and page actions;
  the version belongs in the footer with the canon/standard it names. No `v1.2.3` in the topbar.
- **The header sits in the page's box.** The topbar's inner row is constrained to the same stop as the
  page container and shares its gutter; the bar's own border still spans the viewport, so the surface
  is full-bleed and the content is not. A wordmark that does not line up with the content below it is
  the defect this section exists to prevent.
- **The bar is 48 px including its hairline.** A 48 px row plus a 1 px border is a 49 px bar, and a
  49 px bar puts the selected rule on a different half pixel than the 48 px one beside it — measure
  the box, not the row. `AppShell` renders `h-12` + `border-b` (48 total, 47 content) and a generated
  document matches it: `height: 47px` on the row, `border-bottom: 1px` on the bar.
- **The bar sticks.** `AppShell`'s topbar and a generated document's `.pg-bar` are `position: sticky`
  at `top: 0`, on an opaque `--surface`, `z-index: 30`: the page scrolls under the header, and a
  scrolled screen never loses its identity or its navigation. The sidebar variant's mobile topbar
  sticks the same way; an immersive screen (`variant="none"`) has no bar to stick.
- `AppShell` takes `container` (`default` | `narrow` | `wide` | `none`) and a page renders
  `PageContainer` with the same value. The shell and the page must not disagree — hence both read the
  same prop/token rather than each carrying a number.
- **Below `sm` the bar is identity, actions and a menu — never a scrolling nav.** Six roots at 12.5 px
  are ~470 px of links; a 390 px phone had 250 px left for them, so the strip scrolled, the last roots
  were off-screen and the one being scrolled past was cut in half. `AppShell` hides the inline nav below
  `sm` and keeps it one tap away: a 32 px square menu button at the row's end
  (Phosphor `List`/`X`, hairline border, `aria-expanded`, `aria-controls`), and a panel under the bar of
  full-width 36 px rows carrying the sidebar's selected state (tint + 2 px left rule at the gutter). The
  panel closes on navigate, on `Escape`, and when the viewport crosses to `sm`; a waiting `NavBadge`
  puts a 6 px accent dot on the button, because work waiting on the person must not hide behind a menu.
  No drawer and no sheet: the panel is part of the header, so it drags in no overlay and no `@/lib/utils`.
  *(review rule until `chrome-check` measures the phone bar)*
- **The page does not scroll sideways at 390 px — the width is a rule, not a taste.** A positive page
  is a defect an app ships for months, because a phone shows one column and the overflow is off-screen.
  It is almost never the element you would guess: a vertical stack written `grid gap-4` has an
  **implicit `auto` track**, whose minimum is *min-content*, so one unbreakable token — a sha256 in a
  verify line, a scene name, a CVE list — widens every ancestor and the document with it. Two fixes,
  and a stack usually needs both: a stack declares its track (`grid-cols-1`, i.e. `minmax(0,1fr)`) so
  it can be narrower than its longest word, and token-bearing text carries `overflow-wrap: anywhere`
  (`break-words` is not enough — `break-word` is ignored by intrinsic sizing; `anywhere` is not).
  A wide table is exempt when it sits in its own `overflow-x-auto`; *its* scroll is the fix. Measured at
  390 px on every run: `app-conformance` fails the page, naming the widest offending element.
- **Body copy** inside any stop caps at `72ch`. A table or a board may use the full stop.
- **Empty states have a vertical home.** A page-level empty state is horizontally centred in the
  content stop and starts directly under the page header, not at the vertical middle of a tall page:
  `<EmptyState align="top" />` inside a centred wrapper. A card, drawer or bare block may centre its
  empty state (`align="center"`). *(review rule)*
- **A table shares the card's gutter.** Inside a `CardContent p-0`, the first and last cells pad with
  `px-6`, so the table's first cell and the card's title share an x. A table that starts 24 px left of
  its own title reads as a different object. *(review rule)*
- **Loading reserves its region.** One `Loader` (`registry/loader`) sits in the exact region the
  content will fill, and that region keeps its minimum height while the query runs: the card and chrome
  must not jump when the data arrives. No skeleton, no text placeholder that collapses.
  *(review rule)*
- **A row with a detail page is a link, and the row is the hit area.** The title is a real anchor; its
  `after:absolute after:inset-0` covers the row; the title underlines on row hover
  (`group-hover:underline`), not only on the title's own hover. A control inside the row is
  `relative z-10` and owns its click. Never an `onClick` on the row: the anchor keeps ctrl-click,
  middle-click and the keyboard. *(review rule)*
- **A `<table>` row is the exception to that overlay.** WebKit computes `position: relative` on a
  `<tr>` as `static`, so the inset pseudo-element resolves against the viewport: in Safari it covers
  the whole page and every click, whitespace included, follows whichever row rendered last. A table
  row keeps the title anchor and spreads the rest of the hit area with an `onClick` that follows that
  anchor, leaving modified clicks, middle clicks, inner controls and a live text selection alone.
  `transform`, `will-change`, `contain` and `isolation` on the row do not repair the containing
  block; only `display: grid` does, and that destroys the table. *(review rule)*
- **A long list is not a wall.** Over 12 rows, show the first 8–12 with a count and
  `SeeMoreButton`/`useSeeMore` (`Show all N` / `Show fewer`); a list at or below the limit has no See
  more control. *(review rule)*
- **A page-final list is infinite, not See more.** When a list is the last content on a page and can
  grow without a natural end — a per-flight table, a history — put it at the bottom and reveal one page
  at a time with `useInfiniteReveal`/`InfiniteSentinel` as the reader scrolls. It is followed only by
  the **page footer** (disclaimers, generated timestamp, migration note) and never by a card, action or
  another content block; the footer is part of the page, not an item in the list. A See more control
  belongs to a list that has other content below it; an infinite list never carries one. *(review rule)*
- **A page's disclaimers belong in the page footer, not between cards.** A sentence about what the
  data includes, what predates the current schema or when the page was generated goes in the
  `page-footer` block after the last content. The global shell footer carries the version only.
  *(review rule)*
- **An irreversible or start action asks once.** Start, close, reset and other actions with a
  consequence use the `confirm-dialog` block: the title names the object, the description names the
  consequence, and the confirm label repeats the action. Never a native `window.confirm`, never
  "Are you sure?". *(review rule)*
- **A collapsible is the `disclosure` block.** The chevron and its label share one 32px row, the
  trigger is a real button with `aria-expanded` and `aria-controls`, and the panel is mounted only
  while open. A raw `<details>` with a hand-built summary repeats the browser's marker and can drop
  the icon onto its own line; do not build one. *(review rule)*
- **A nav badge is a count of work waiting on the person, and it clears when the work does.** `NavBadge`
  (in `app-shell`) renders nothing at zero: a decision to answer, a proposal to apply — never a total the
  screen already shows, never a status, never more than two rooms in one app. It does **not** clear when
  the page is visited; an indicator that disappears on a click teaches the reader to click instead of
  act. The number goes in the tab title too (§24), so a backgrounded app still says something is pending.
  *(judgement rule — the temptation is to badge everything; the rule is the opposite)*
- `check` measures the header row against the page container at 1280 px and fails on a mismatch.

## 17. Overrides — a decision, not drift

A project may break a rule. It may not break one quietly. An override is legitimate when the medium
demands it and the reason is structural — a document that is not an instrument, a deck that is not a
dashboard — never because a screen was easier to build that way. A declared override is part of the
family; an undeclared one is drift.

Record it in the project's `MESSER.md`, dated, with the rule, the scope and the exit condition:

```md
| 2026-11-08 | R2 | The player bar keeps a 1px top border + blur | Blur is the only way to read
lyrics over artwork; drop when the artwork column becomes opaque |
```

The test is scope: an override covers a named surface and a named rule; it never becomes "this app
does it differently".

**A drawn object is one named surface.** When a surface must read as a piece of hardware — a remote, a
console face, a deck — rounding, layered shadows, gradients and a material texture are the object's
material rather than a control's styling. Mark its root with `data-device-object`; the conformance gate
then exempts that subtree from R1 (radii) and R10 (control heights) and from the meta-label probe, and
`app-conformance` skips its engraved captions. Three conditions keep it legal: the surface is declared
in `MESSER.md` with the route it applies to; it is scoped to that route, while every card, row, panel,
button and settings page in the same app stays square, hairline and shadow-free; and every control
inside it carries an `aria-label`, because its visible caption is small. Type inside the object still
respects the 10px floor. The instrument parts of an overridden app still follow the canon — News may
print a serif paper, but its board and desk stay Golos + JetBrains.

**Two standing precedents.** They are the standard, not a loophole:

- **Messer News** — a serif reading face inside the edition, and a kicker cut harder than the canon
  label. The edition is a newspaper: a document with a masthead and a reading measure. The serif is
  confined to the paper; the board and desk stay canon.
- **Messer Swipe** — poster typography, thumb-first density, and the Lucide icon family (§9). A swipe
  deck is a mobile medium before it is a dashboard: targets are thumbs, type is read at arm's length,
  and motion is the interaction.

Maximum five open overrides per project. The sixth is a design conversation, not a commit.

**When the canon itself is wrong**, the override is not the answer: file a proposal. The surface, the
measured cost, the shape and the rule id — `docs/PROPOSALS.md` in this repository — and the rule changes
for every project instead of for one.

## 18. Badges

A badge is a word in a box, not a stamp.

- **Case.** Sentence case with the first letter capitalised — `Healthy`, `Queued`, `All`, `12 open`.
  Never uppercase (the meta label, §5, is the only all-caps style in the system) and never a raw
  lowercase enum value. A badge is not a label and does not inherit a label's uppercase.
- **One geometry.** 20 px tall, `padding-inline: 8px`, `6px` between icon and word, **12 px Golos
  600, line-height 1.4**, square, 1 px `--border-strong`. The box follows the label; it never shrinks
  to fit. The weight and leading are the badge's own, set by the `status-badge` block rather than
  inherited from whatever the atom's default happens to be — that is what made one family's status
  chips read as four (2026-12-14: Jakob, "the badges should have golos text in it semibold with
  slightly more leading").
- **Room to breathe.** At least 8 px of clear space on every side: 8 px between two badges, 8 px
  between a badge and a heading, a value or a table cell's edge. A badge touching text reads as part
  of that text. Badge rows use `gap: 8px`; a badge inside a padded cell keeps that padding.
- **Colour reinforces** (§8): icon and word first, tone second.

A badge never becomes a button and never carries a second line.

## 19. The type floor

Nothing in the system renders below **10px**, and 10px belongs to machine meta alone. The canon's meta
label sits at 10.5 (§5); a dense instrument may drop the half-step for a mono chip, a table unit or a
kicker — never for language. It is the machine whisper, not a way to fit more prose on a screen.

- **Language is 12.5px or larger.** Body 14, `small` 12.5, prose 15. Captions, helper lines, empty
  states, field labels, badge words and control labels all sit in that band.
- **No one-off sizes.** The scale is the scale: 10 / 10.5 / 12 / 12.5 / 14 / 15 / 16 / 24 / 32 — the
  two smallest steps are machine meta only. A 9px micro-label, an 8px corner note or a hand-written
  `font-size: 11px` is drift, not density.
- **If it does not fit, say less** (§12). Smaller type is never the answer to a crowded screen.
- The only exception is an override under §17 — News' kicker is the one standing case, and it is
  confined to the paper.

## 20. Going back

A page below the top level has one way out, and it is the same in every project:

- **A root page has no back control.** Back is for a page below the top level. Every root room is a
  shell nav item (§21); a root that carries a back link — or is reachable only through a link on
  another page — is a navigation defect, not a hierarchy. Nested pages (history, settings, an item)
  use `back-link` to their root. *(review rule)*
- **A button, not a word.** A 32 px outlined control (`--surface`, `--border-strong`, square) with a
  Phosphor `ArrowLeft` at 16 px, bold, `currentColor`. Never a bare `←` character, never a ghost text
  link, never a breadcrumb posing as a control.
- **Name the destination.** The label is `Back to <where it came from>` — "Back to the queue", "Back
  to today's edition", "Back to search". "Back" alone is legal only when the destination has no name.
  Sentence case, Golos, 14 px.
- **Dynamic by origin, fixed in shape.** The label and the `href` come from the link that opened the
  page (router state), falling back to the parent route when the URL was opened cold. A fixed parent
  is a guess: from Settings opened out of Recent, "Back to the composer" is simply wrong.
- **Keep a trail, not a referrer.** A single-page app has no `document.referrer`, and router state
  dies on reload. Keep a small per-tab stack in `sessionStorage`, push the path on every settled
  route, and label the control from the entry before the current one. Hand the click to
  `history.back()` only when the trail says the previous entry is the same destination; otherwise let
  the anchor navigate. On a cold load the trail is empty and the parent is the honest fallback. The button's
  width follows that label; the internal spacing does not — 8 px between arrow and text, 10 px inline
  padding, 16 px to the page title below.
- **Left-aligned with the content column**, above the title, never in the page header's `actions`
  slot (actions point forward). *(review rule)*
- **One implementation:** the `back-link` block. An app resolves its origin into `href` and `label`
  and passes them in; it does not restyle the control. `history.back()` may be wired through
  `onNavigate` when returning should restore the origin's own state, but the `href` must still be a
  real destination — a back control that dead-ends on a cold load is a broken link. A page-level
  navigation button that leaves the screen (forward or back) takes the same 32 px shape, arrow and
  gap.

## 21. Links — the arrow tells the destination

A link that moves **within** the current surface — an in-page anchor, another route in the same app,
a detail view — carries a Phosphor `ArrowRight` after its label.

A link that leaves the current surface — another origin, another subdomain, a new tab, a public
repository — carries a Phosphor `ArrowUpRight` after its label.

- The arrow is 12 px, `--text-3`, `currentColor`, 6 px from the label, `aria-hidden`. It never
  replaces the link's accessible name.
- **One arrow, at the end.** Do not put a leading arrow, a bare `→` character or an icon-only link
  where a label would fit.
- **Rows, cards and tiles are the affordance.** A row that navigates as a whole, a project tile or a
  card does not repeat an arrow in every cell; the row's own hover and the title link carry the
  action.
- **A contents rail is a destination list, not body copy.** Its items do not each need an arrow; the
  rail's selected state is the affordance. Header, footer and body text links follow the rule.
- **The header nav is exempt.** A nav item in the topbar — the app's own sections, or the front
  door's surfaces — carries no arrow. The bar's 32 px hit area, its `--surface-2` hover and its
  selected rule are the affordance, and six arrows in one 48 px row are noise. This is the single
  mechanical exemption, and it is measured: `chrome-check.mjs` fails a header nav item that renders
  an `svg`/`img`. An icon-only *action* in the bar's action slot (source, theme) is a control, not a
  labelled link, so §9 governs it instead.
- **A root path is a nav item, not an in-page link.** Every root room is in the shell's nav; a card,
  footer or header action is never the only route to a root (`System →`, `Edit taste →`). Settings and
  System are the exception: they are chrome-level controls in the shell's `actions` (§22), not root
  rooms. Every root stays reachable at 390 px: at that width the shell folds the nav into the phone
  menu of §16 ("the phone bar"), and a root that is neither in the bar nor in the menu is a silent
  hide. *(review rule)*
- The same geometry applies in a React shell and a generated static document; the markup differs,
  the affordance does not.

Two blocks implement the rule: **`nav-link`** (a label plus its destination arrow, `tone="quiet"` for
the colophon) and **`row-link`** (a title anchor whose `after:inset-0` makes the whole row the target —
the row carries `group relative` and the title underlines on row hover; a control inside the row takes
`relative z-10` and owns its click). A new surface uses those two rather than a hand-rolled arrow.

## 22. Settings

A settings page is a form whose values outlive the request, and it has one shape.

- **A page, not a modal.** One gear in the shell's `actions`, left of the theme toggle, on every route
  of the app — and never on a public host, where the values belong to the deployment's owner.
- **Settings and System are chrome, not roots.** A project with a Settings page, a System page or
  both exposes each as a 32px icon button in the shell's `actions`, left of the theme toggle; the
  Settings gear and the System control are different icons. The control carries
  `aria-current="page"` and the selected treatment (§11) while its page is open, exactly like the
  Warden's settings gear. Neither is a nav item, and `AppShell`'s `active` stays `""` on that route.
  *(review rule)*
- **The gear carries the selected state, and no root nav item is selected while settings is open.** A
  detail route (`/fixes/:id`, `/jobs/:id`) selects its room; a chrome-level surface (settings, a
  specimen sheet) selects no root. `AppShell`'s `active` therefore never falls back to `/`: pass the
  room or `""`. The opener is 32 px, `aria-current="page"`, selected treatment from §11 (tint + 2 px
  rule), never a filled accent square. *(review rule)*
- **One Save.** The page owns the draft, the bar carries the count, `Save` is disabled while clean or
  pending. A per-row `Save` is legal only when the page has exactly one setting. Twenty buttons is
  twenty chances to forget one; one button over twenty rows turns a typo into a page-wide rejection,
  which is why the *error* still lands per row.
- **Three words, never two meanings.** `DEFAULT` — nothing was written. `CUSTOM` — the page wrote
  this, and a `Reset` beside it returns to the default. The environment's variable in a mono code box —
  the value is pinned, the control is disabled, and the stored value survives underneath so removing
  the variable restores it. `UNSAVED` is a fourth marker and sits next to the label; it never replaces
  the provenance, because a row can be both.
- **Units for the reader.** MiB, not bytes. "24 hours", not `86400`. Toggle chips, not a
  comma-separated string. The API keeps the machine unit; the page converts, at the edge, once.
- **A boot-only key says so.** "Restart to change", always read-only, in its own collapsed group.
- **Provenance is a label, not decoration:** 10.5 px mono caps (rule 5), the variable in `--surface-2`
  with a hairline border, and a 14 px lock only when the value cannot be changed here.
- **The block is `settings-page`** (with `settings-row`); a section inside deeper settings uses
  `settings-section bar={false}` so the page's single bar stays the only one.

## 23. Installable surface

When a project ships as a home-screen app (`pwa: true` in its manifest), the UI side has four rules and
one warning.

- **The first header row is not under the status bar.** `apple-mobile-web-app-status-bar-style` is
  `default`. `black-translucent` draws the page under iOS's frosted material, and the header looks
  out of focus — padding the top again makes it worse.
- **Safe areas only where the platform does not inset.** `padding-bottom: env(safe-area-inset-bottom)`
  on the sticky control; nothing extra at the top in standalone.
- **An install row, not an install prompt.** iOS has no `beforeinstallprompt`: one dismissible row
  (Safari, not standalone, shown once) that says Share → Add to Home Screen.
- **Click targets keep their size; legends do not.** Keycaps disappear on touch, the control keeps its
  height, and the label and icon centre in what is left.
- **Warning: the static assets need a session-free path.** The icon, manifest, worker and favicons are
  fetched before any cookie exists; behind an access layer the tile falls back to a letter. See the
  project standard's deploy section. The icon is cached at install: after changing it, remove and
  re-add the tile.

## 24. The document head

The tab is part of the product: it is what a backgrounded app, a bookmark and a shared link read.

- **One function per app.** `formatTitle`/`useDocumentTitle` (`document-title` block) is the only place a
  title is assembled. Five hand-written `document.title = …` calls are five titles that disagree, and a
  stale one after navigation is a bug.
- **`<Screen> · <Product>`.** `·` is U+00B7 with spaces; the product is the stable suffix and is exactly
  the display name. The root is the product alone — no tagline, no second separator, no `|`, `—` or `-`.
  A detail route passes the item's own name (`Router's UPnP … · Messer Warden`).
- **A count prefix, when work is waiting on the person:** `(2) Now · Messer Warden`. The same number as
  the nav badge (§16), from the same source, cleared when the count reaches zero — never on a visit. It
  is the one thing a title says that a screenshot cannot.
- **60 characters, and the product survives.** Over the cap the screen is clipped; below a readable
  minimum it is dropped rather than reduced to an ellipsis in a tab. The `index.html` `<title>` is the
  product name — the no-JS fallback the first route change replaces.
- **The description is one sentence**, ≤155 characters, saying what the surface is for; `og:title` and
  `og:description` mirror the title and description on public pages, and only there.

## 25. Patterns — the shape, not only the parts

An atom is a control and a block is a composed control. A **pattern** is an arrangement of blocks for
a screen shape that recurs: a detail panel, a settings page, a stats strip, the header actions
cluster. Patterns are the tier this canon was missing, and its absence is measurable — every app had
a stats row and no two were the same, two apps opened a sheet with two different animations, and the
gear in the top bar had three different selected treatments.

- **A shape in two apps is a pattern.** The promotion threshold is two, the same as a block. The
  arrangement is contributed to `registry/` (it is still a registry item, still byte-identical in
  every app) and the two apps install it. It is never copied.
- **A pattern owns its container.** The panel decides its side from the viewport; a settings page
  must fit inside a 440 px panel without the app writing `!important` over it. Where a block's
  internal grid depends on the space it is given, that grid uses a container query, never `sm:`.
- **A pattern owns its contract.** The panel owns the scrim, the motion, the drag, the footer, the
  close control and the focus rule; a settings page owns the eyebrow, the count line, the groups, the
  provenance and the bar that appears only while dirty. An app composes the pattern and fills slots;
  when it needs a variant it extends the pattern, and the extension is the block's next version.
- **`check.mjs` names the composition.** R23 warns when an app composes an overlay atom by hand
  instead of the pattern; R17 already names a hand-built settings/login/not-found page. A declared
  deviation lives in `.messer-ui.json` like any other.

### The budgets

Three things prose cannot enforce, measured on every route by `app-conformance`:

| Budget | Where | Ceiling |
|---|---|---|
| Mono share | `canon/budgets.json` | 1.5 % of visible characters on a display surface, 5 % on a dashboard |
| Long copy | `canon/budgets.json` | a block of text over 160 characters, 12 per dashboard route |
| Layout shift | `canon/budgets.json` | CLS 0.1 — the layout the reader gets is the layout that was reserved |
| Overlay motion | `canon/states.json` | 280 ms in, 180 ms out; a general transition 240 ms |

A route's baseline (`uiBaseline` in `.messer-ui.json`) is the ratchet: a route may not get worse than
the day the baseline was taken. The budgets are warnings until `canon-coverage.mjs` reads zero, then
they are failures — the same promotion path §16's phone width took.
