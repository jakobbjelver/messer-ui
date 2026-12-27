"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Input } from "./input";
import { Loader } from "./loader";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

/**
 * The full Phosphor catalogue as path geometry — every glyph, searchable by
 * name, in an 8-column grid inside a popover. The 1.2 MB JSON is a lazy chunk
 * fetched the first time a picker or a glyph renders.
 *
 * The app supplies `@/lib/icon-catalog.json`, generated from
 * `@phosphor-icons/react` by `scripts/build-icon-catalog.mjs` (`npm run icons`),
 * so the picker can draw a glyph the app never imported.
 */
type Catalog = {
  v: number;
  viewBox: string;
  weights: string[];
  icons: Record<string, { fill?: string[]; regular?: string[] }>;
};

const WEIGHT = "fill";
let cached: Catalog | null = null;
let pending: Promise<Catalog> | null = null;

export function loadIconCatalog(): Promise<Catalog> {
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    // @ts-ignore -- generated JSON (npm run icons); typed as any here on purpose
    const load = import("@/lib/icon-catalog.json") as Promise<{ default: Catalog }>;
    pending = load.then((mod) => {
      cached = mod.default;
      return cached;
    });
  }
  return pending;
}

function useCatalog(): Catalog | null {
  const [catalog, setCatalog] = useState<Catalog | null>(cached);
  useEffect(() => {
    if (catalog) return;
    let live = true;
    loadIconCatalog().then((next) => {
      if (live) setCatalog(next);
    });
    return () => {
      live = false;
    };
  }, [catalog]);
  return catalog;
}

/** Draws one catalog glyph by kebab name; renders nothing until the catalog is loaded. */
export function CatalogGlyph({
  name,
  size = 16,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const catalog = useCatalog();
  const paths = catalog?.icons[name]?.[WEIGHT] ?? catalog?.icons[name]?.regular;
  if (!paths?.length) return null;
  return (
    <svg
      viewBox={catalog?.viewBox ?? "0 0 256 256"}
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

const SHOWN = 120;

/**
 * Icon picker: a 32 px square trigger showing the chosen glyph, opening a
 * popover with a name filter and the glyph grid. The grid is windowed by hand
 * (`SHOWN`) rather than virtualised: search is the real interaction and 120
 * inline SVGs are cheaper than scroll maths.
 */
export function IconPicker({
  value,
  onChange,
  id,
  showName = true,
}: {
  /** Kebab-case Phosphor name, e.g. "house-line". */
  value: string;
  onChange: (name: string) => void;
  id?: string;
  showName?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const catalog = useCatalog();
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  // Open on the current glyph, not on "acorn": a picker that opens at the top
  // of the alphabet hides the one already chosen.
  useEffect(() => {
    if (!open || !value) return;
    const raf = requestAnimationFrame(() => {
      listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(raf);
  }, [open, value, catalog]);

  const names = useMemo(() => (catalog ? Object.keys(catalog.icons).sort() : []), [catalog]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? names.filter((name) => name.includes(q)) : names;
  }, [names, query]);

  const picked = (name: string) => {
    onChange(name);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            aria-label={value ? `Icon: ${value}` : "Choose an icon"}
            className="grid size-8 shrink-0 cursor-pointer place-items-center border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-2)]"
          >
            {value ? (
              <CatalogGlyph name={value} size={16} />
            ) : (
              <span aria-hidden="true" className="font-mono text-[0.6rem] text-[var(--text-3)]">
                –
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" side="top" collisionPadding={8} className="z-[60] w-[min(320px,calc(100vw-48px))] p-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={catalog ? `Search ${names.length} glyphs` : "Loading…"}
            aria-label="Search icons"
            className="mb-2 h-7 px-2 text-xs"
            autoFocus
            onKeyDown={(event) => {
              if (event.key === "Enter" && matches[0]) {
                event.preventDefault();
                picked(matches[0]);
              }
            }}
          />

          {!catalog ? (
            <Loader label="Loading glyphs" className="py-8" />
          ) : (
            <>
              <div
                ref={listRef}
                role="listbox"
                aria-label="Icons"
                className="grid max-h-56 grid-cols-8 gap-1 overflow-y-auto"
              >
                {matches.slice(0, SHOWN).map((name) => {
                  const paths = catalog.icons[name][WEIGHT] ?? catalog.icons[name].regular;
                  if (!paths?.length) return null;
                  const on = name === value;
                  return (
                    <button
                      key={name}
                      type="button"
                      role="option"
                      aria-selected={on}
                      aria-label={name}
                      onClick={() => picked(name)}
                      className={[
                        "grid size-8 cursor-pointer place-items-center border transition-colors",
                        on
                          ? "border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--foreground)]"
                          : "border-transparent text-[var(--text-2)] hover:border-[var(--border)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
                      ].join(" ")}
                    >
                      <svg
                        viewBox={catalog.viewBox}
                        width={16}
                        height={16}
                        fill="currentColor"
                        aria-hidden="true"
                        focusable="false"
                      >
                        {paths.map((d, i) => (
                          <path key={i} d={d} />
                        ))}
                      </svg>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--text-3)]">
                <span>
                  {matches.length === 0 ? "no match" : `${matches.length} of ${names.length}`}
                  {matches.length > SHOWN && ` · first ${SHOWN}`}
                </span>
                {value ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChange("");
                      setOpen(false);
                    }}
                    className="cursor-pointer uppercase tracking-[0.08em] underline decoration-dotted underline-offset-2 hover:text-[var(--foreground)]"
                  >
                    remove
                  </button>
                ) : null}
              </div>
            </>
          )}
        </PopoverContent>
      </Popover>
      {showName ? (
        <span className="min-w-0 truncate font-mono text-[11px] text-[var(--text-3)]">{value || "no icon"}</span>
      ) : null}
    </div>
  );
}
