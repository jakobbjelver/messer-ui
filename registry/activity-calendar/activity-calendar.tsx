export type ActivityCalendarProps = {
  /** Month to show, YYYY-MM. */
  month: string;
  /** Today's date (YYYY-MM-DD); marked as current and anything later is disabled. */
  today?: string;
  /** Selected date (YYYY-MM-DD). */
  selected?: string;
  /**
   * Heat level per date: 0 (a recorded day with almost no activity) to 4 (busiest).
   * Dates absent from the map have no data and stay plain; values are clamped.
   */
  levels?: Record<string, number>;
  /** Range start (YYYY-MM-DD); an endpoint stays outlined and the span is tinted. */
  rangeStart?: string;
  /** Range end (YYYY-MM-DD); omit while choosing the end. */
  rangeEnd?: string;
  /** Preview end while choosing a range; drawn as a lighter span from `rangeStart`. */
  rangeHover?: string;
  onSelect: (date: string) => void;
  /** Called with a day on pointer enter/focus, and undefined when the pointer leaves the grid. */
  onHover?: (date?: string) => void;
  /** Accessible description of a day, e.g. "25 September 2026, 85.8 km"; defaults to the date. */
  describe?: (date: string, level: number | undefined) => string | undefined;
  className?: string;
};

const WEEKDAYS = ["mo", "tu", "we", "th", "fr", "sa", "su"];

// Percent of foreground mixed over the surface for levels 0..4. Level 3+ flips the numeral
// to the surface colour so the number stays legible on the darker cell.
const FILLS = [8, 24, 42, 64, 86];

type Cell = { date: string; day: number };

/** Pure month grid: Monday-first weeks, leading/trailing blanks as null. */
export function monthCells(month: string): Array<Cell | null> | null {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const year = Number(m[1]);
  const mon = Number(m[2]);
  if (mon < 1 || mon > 12) return null;
  const first = new Date(Date.UTC(year, mon - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7; // Monday = 0
  const days = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const cells: Array<Cell | null> = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= days; d++) {
    cells.push({ day: d, date: `${m[1]}-${m[2]}-${String(d).padStart(2, "0")}` });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/**
 * A month grid with a built-in activity heatmap: seven columns, Monday first, one button
 * per day. The heat is a foreground/surface mix derived from the level (0–4), so the grid
 * follows light/dark with the rest of the page; the level is also on `data-level`. Today
 * gets a foreground border, the selected day a second outline, future days are disabled,
 * and out-of-month cells are blank. Range mode outlines both endpoints (`rangeStart` /
 * `rangeEnd`) and tints the days between them, with `rangeHover` previewing the end while
 * picking. No date library.
 */
export function ActivityCalendar({
  month,
  today,
  selected,
  levels,
  rangeStart,
  rangeEnd,
  rangeHover,
  onSelect,
  onHover,
  describe,
  className,
}: ActivityCalendarProps) {
  const cells = monthCells(month);
  if (!cells) return null;
  const previewEnd = rangeEnd ?? rangeHover;
  let spanLo = "";
  let spanHi = "";
  if (rangeStart && previewEnd) {
    spanLo = rangeStart <= previewEnd ? rangeStart : previewEnd;
    spanHi = rangeStart <= previewEnd ? previewEnd : rangeStart;
  }
  return (
    <div
      data-slot="activity-calendar"
      className={["grid gap-1.5", className ?? ""].join(" ").trim()}
      onMouseLeave={onHover ? () => onHover(undefined) : undefined}
    >
      <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="text-center font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-[var(--text-3)]"
          >
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5" role="group" aria-label={`Calendar ${month}`}>
        {cells.map((c, i) => {
          if (!c) return <span key={`blank-${i}`} aria-hidden="true" />;
          const raw = levels?.[c.date];
          const level = raw === undefined ? undefined : Math.max(0, Math.min(4, raw));
          const future = today !== undefined && c.date > today;
          const isToday = today === c.date;
          const isEndpoint = rangeStart === c.date || rangeEnd === c.date;
          const isSelected = selected === c.date || isEndpoint;
          const inRange = Boolean(spanLo && c.date >= spanLo && c.date <= spanHi && !isEndpoint);
          const preview = inRange && !rangeEnd;
          const label = describe?.(c.date, level) ?? c.date;
          const endpointRange = isEndpoint && Boolean(rangeStart || rangeEnd);
          const dark = endpointRange || (level !== undefined && level >= 3 && !isSelected);
          const classes = [
            "relative grid aspect-square place-items-center border font-mono text-[11px] leading-none tabular-nums transition-colors",
            dark ? "text-[var(--surface)]" : "text-[var(--foreground)]",
            isSelected
              ? "border-[var(--foreground)] outline outline-2 outline-offset-[-2px] outline-[var(--foreground)]"
              : isToday
                ? "border-[var(--foreground)]"
                : "border-[var(--border)]",
            future ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:border-[var(--border-strong)]",
          ]
            .join(" ")
            .trim();
          const style =
            endpointRange
              ? { backgroundColor: "color-mix(in oklab, var(--foreground) 86%, var(--surface))" }
              : inRange
                ? { backgroundColor: `color-mix(in oklab, var(--foreground) ${preview ? 6 : 10}%, var(--surface))` }
                : level !== undefined
                  ? { backgroundColor: `color-mix(in oklab, var(--foreground) ${FILLS[level]}%, var(--surface))` }
                  : undefined;
          return (
            <button
              key={c.date}
              type="button"
              disabled={future}
              className={classes}
              data-level={level}
              data-range={isSelected && (rangeStart || rangeEnd) ? "endpoint" : inRange ? "in" : undefined}
              aria-label={label}
              aria-pressed={isSelected}
              aria-current={isToday ? "date" : undefined}
              onClick={() => onSelect(c.date)}
              onMouseEnter={onHover ? () => onHover(c.date) : undefined}
              onFocus={onHover ? () => onHover(c.date) : undefined}
              style={style}
            >
              {c.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
