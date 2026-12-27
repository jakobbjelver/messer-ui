import type { ReactNode } from "react";

import { HybridTooltip, HybridTooltipContent, HybridTooltipTrigger } from "./hybrid-tooltip";

export type BarDatum = { label: string; value: number; hint?: ReactNode };

export type BarChartProps = {
  data: BarDatum[];
  /** Formats a value for the bar's tooltip / accessible table; defaults to the raw number. */
  format?: (value: number) => string;
  /** Top of the scale; defaults to the largest value in `data` (at least 1). */
  max?: number;
  /** One accessible sentence for the whole chart, e.g. "Distance per month, 2026". */
  ariaLabel: string;
  /** Height of the plotting area in px; bars grow from the baseline. */
  height?: number;
  className?: string;
};

/**
 * A small vertical bar chart with no dependency: one CSS column per bar, its height a
 * percentage of the largest value. Bars use the ink token (so the theme switch is free);
 * a zero bar keeps a 1px mark on the baseline. Each bar is focusable and carries its
 * value in a HybridTooltip (never a native title), and a visually hidden table gives
 * screen readers the same series.
 */
export function BarChart({
  data,
  format = (v) => String(v),
  max,
  ariaLabel,
  height = 160,
  className,
}: BarChartProps) {
  const top = Math.max(1, max ?? Math.max(...data.map((d) => d.value), 0));
  return (
    <figure data-slot="bar-chart" className={["m-0 grid gap-2", className ?? ""].join(" ").trim()}>
      <div
        role="img"
        aria-label={ariaLabel}
        className="grid items-end gap-1"
        style={{ gridTemplateColumns: `repeat(${Math.max(data.length, 1)}, minmax(0, 1fr))` }}
      >
        {data.map((d, i) => {
          const pct = Math.max(0, Math.min(100, (d.value / top) * 100));
          return (
            <div key={`${d.label}-${i}`} className="flex min-w-0 flex-col items-center justify-end gap-1.5">
              <HybridTooltip>
                <HybridTooltipTrigger asChild>
                  <div
                    tabIndex={0}
                    aria-label={`${d.label}: ${d.hint ?? format(d.value)}`}
                    className="flex w-full items-end justify-center border-b border-[var(--border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                    style={{ height }}
                  >
                    <span
                      aria-hidden="true"
                      className={
                        d.value > 0
                          ? "block w-full max-w-6 bg-[var(--foreground)]"
                          : "block w-full max-w-6 bg-[var(--border)]"
                      }
                      style={{ height: d.value > 0 ? `${Math.max(pct, 1.5)}%` : "1px" }}
                    />
                  </div>
                </HybridTooltipTrigger>
                <HybridTooltipContent side="top">
                  <span className="font-mono">{d.label}</span>: {d.hint ?? format(d.value)}
                </HybridTooltipContent>
              </HybridTooltip>
              <span className="max-w-full truncate font-mono text-[10.5px] leading-none text-[var(--text-3)]">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="sr-only">
        <table>
          <caption>{ariaLabel}</caption>
          <tbody>
            {data.map((d, i) => (
              <tr key={`${d.label}-${i}`}>
                <th scope="row">{d.label}</th>
                <td>{d.hint ?? format(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}
