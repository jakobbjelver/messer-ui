"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { CaretDown, Check, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";

import { Button } from "./button";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type ComboboxOption = {
  value: string;
  label: string;
  /** Second line (an address, an id, a coordinate pair). */
  description?: string;
  /** Leading glyph (16 px, currentColor). */
  icon?: ReactNode;
  disabled?: boolean;
  /** A trailing action (e.g. a dropdown trigger); kept outside the option button. */
  trailing?: ReactNode;
};

/**
 * A searchable single-select combobox: a 32 px trigger showing the current
 * choice, opening a popover with a filter input and a listbox. Arrow keys move
 * the active row, Enter picks it, Escape closes (Radix). Options may carry a
 * trailing action (rendered as a sibling outside the option button) and the
 * footer may be a function of the query ("Create tag …").
 */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No matches",
  ariaLabel,
  id,
  className,
  disabled,
  footer,
}: {
  options: ComboboxOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  ariaLabel?: string;
  id?: string;
  className?: string;
  disabled?: boolean;
  /** Extra content under the list; a function receives the current query. */
  footer?: ReactNode | ((query: string) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const selected = options.find((o) => o.value === value);
  const footerNode = typeof footer === "function" ? footer(query) : footer;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.description ?? "").toLowerCase().includes(q),
    );
  }, [options, query]);

  const handleOpen = (next: boolean) => {
    setOpen(next);
    if (next) {
      setQuery("");
      const idx = options.findIndex((o) => o.value === value);
      setActive(idx >= 0 ? idx : 0);
    }
  };

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return;
    onValueChange(option.value);
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, Math.max(matches.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = matches[active];
      if (option) pick(option);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-haspopup="listbox"
          disabled={disabled}
          className={[
            "h-8 w-full justify-between border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-sm font-normal hover:bg-[var(--surface-2)]",
            className ?? "",
          ]
            .join(" ")
            .trim()}
        >
          <span className="flex min-w-0 items-center gap-2 text-left">
            {selected?.icon ? <span className="flex shrink-0 text-[var(--text-2)]">{selected.icon}</span> : null}
            {selected ? (
              <span className="truncate">{selected.label}</span>
            ) : (
              <span className="truncate text-[var(--text-3)]">{placeholder}</span>
            )}
          </span>
          <CaretDown size={14} aria-hidden="true" className="shrink-0 text-[var(--text-3)]" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[240px] p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-2 py-1.5">
          <MagnifyingGlass size={14} aria-hidden="true" className="shrink-0 text-[var(--text-3)]" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            aria-controls={listId}
            autoFocus
            autoComplete="off"
            className="h-6 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          />
        </div>
        <div id={listId} role="listbox" aria-label={ariaLabel ?? "Options"} className="max-h-64 overflow-y-auto p-1">
          {matches.length === 0 ? (
            <p className="m-0 px-2 py-3 text-sm text-[var(--text-2)]">{emptyText}</p>
          ) : (
            matches.map((option, i) => (
              <div
                key={option.value}
                role="none"
                onMouseEnter={() => setActive(i)}
                className={[
                  "flex items-center gap-1 transition-colors",
                  i === active ? "bg-[var(--surface-2)]" : "bg-transparent",
                ]
                  .join(" ")
                  .trim()}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  disabled={option.disabled}
                  onClick={() => pick(option)}
                  className={[
                    "flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent px-2 py-1.5 text-left text-sm",
                    option.disabled ? "cursor-not-allowed opacity-50" : "",
                  ]
                    .join(" ")
                    .trim()}
                >
                  {option.icon ? <span className="flex shrink-0 text-[var(--text-2)]">{option.icon}</span> : null}
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="truncate">{option.label}</span>
                    {option.description ? (
                      <span className="truncate font-mono text-[10.5px] text-[var(--text-3)]">{option.description}</span>
                    ) : null}
                  </span>
                  {option.value === value ? <Check size={14} aria-hidden="true" className="shrink-0" /> : null}
                </button>
                {option.trailing ? <span className="shrink-0 pr-1">{option.trailing}</span> : null}
              </div>
            ))
          )}
        </div>
        {footerNode ? (
          <div className="border-t border-[var(--border)] p-1" onClick={() => setOpen(false)}>
            {footerNode}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
