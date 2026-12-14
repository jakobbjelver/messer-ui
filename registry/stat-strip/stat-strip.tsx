import type { ReactNode } from "react";

/**
 * A row of stats as one hairline grid — the strip every app has and every app composed itself.
 *
 * Messer Sound drew `.statstrip` by hand with 9.5 px labels (below the §19 floor), Crate and
 * Transcode each wrote their own grid. The strip is the arrangement, so it belongs here: one
 * 1 px-gap grid on `--border`, each cell a `Stat`, labels on the meta spec.
 *
 * The columns are literal class names: a template string would be invisible to Tailwind and the
 * strip would silently collapse to one column.
 */

export type StatStripProps = {
  items: Array<{ label: string; value: ReactNode; hint?: ReactNode }>;
  /** How many cells across at the widest stop; the strip drops to two, then one, as it narrows. */
  columns?: 2 | 3 | 4;
  className?: string;
};

const GRID: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

export function StatStrip({ items, columns = 4, className }: StatStripProps) {
  return (
    <div
      data-slot="stat-strip"
      className={["grid gap-px border border-[var(--border)] bg-[var(--border)]", GRID[columns], className ?? ""].join(" ").trim()}
    >
      {items.map((item) => (
        <div key={item.label} data-slot="stat-strip-cell" className="flex min-w-0 flex-col gap-1 bg-[var(--surface)] px-3 py-2.5">
          <span className="font-mono text-[10.5px] uppercase leading-none tracking-[0.1em] text-[var(--text-3)]">
            {item.label}
          </span>
          <span className="font-mono text-xl leading-none tabular-nums text-[var(--foreground)]">{item.value}</span>
          {item.hint ? <span className="text-xs leading-snug text-[var(--text-3)]">{item.hint}</span> : null}
        </div>
      ))}
    </div>
  );
}
