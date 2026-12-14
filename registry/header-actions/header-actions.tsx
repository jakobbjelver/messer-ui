import type { ComponentProps, ComponentType, ReactNode } from "react";

/**
 * The shell's actions cluster: the settings gear, the theme toggle, then anything the page adds.
 *
 * The gear is the shape every app has and every app drew differently — some filled it when Settings
 * was open, some gave it the nav underline, some left it inert (canon §22 says a chrome route selects
 * its own opener and never a root nav item). This block is the one treatment: 32 px outlined, the
 * gear in `--text-2`, and when Settings is active the canon's selected state — accent tint + the 2 px
 * rule on the leading edge — plus `aria-current="page"` so the state is not colour-only.
 *
 * Presentational: the app supplies the href and its router's link component, exactly like `AppShell`.
 */

type LinkLike = ComponentType<{
  href: string;
  className?: string;
  "aria-current"?: "page";
  "aria-label"?: string;
  children: ReactNode;
}>;

export type HeaderActionsProps = {
  /** The settings route. Without it the cluster is the theme toggle and the children. */
  settings?: { href: string; label?: string };
  /** The current route, so the gear can carry the selected state (§22). */
  active?: string;
  dark: boolean;
  onToggleTheme: () => void;
  linkComponent?: LinkLike;
  children?: ReactNode;
  className?: string;
};

const isActive = (href: string, active?: string) =>
  Boolean(active) && (active === href || active!.startsWith(href.replace(/\/$/, "") + "/"));

export function HeaderActions({
  settings,
  active,
  dark,
  onToggleTheme,
  linkComponent,
  children,
  className,
}: HeaderActionsProps) {
  const Link = (linkComponent ?? "a") as LinkLike;
  const on = settings ? isActive(settings.href, active) : false;

  return (
    <div data-slot="header-actions" className={["flex shrink-0 items-center gap-2", className ?? ""].join(" ").trim()}>
      {settings ? (
        <Link
          href={settings.href}
          aria-label={settings.label ?? "Settings"}
          aria-current={on ? "page" : undefined}
          className={[
            "relative grid size-8 shrink-0 place-items-center border transition-colors duration-150",
            on
              ? "border-[var(--border-strong)] bg-primary/10 text-[var(--foreground)] after:absolute after:inset-y-0 after:left-0 after:w-0.5 after:bg-primary"
              : "border-border bg-[var(--surface)] text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
          ].join(" ")}
        >
          <Gear aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
      <button
        type="button"
        data-slot="theme-toggle"
        data-dark={dark ? "" : undefined}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        onClick={onToggleTheme}
        className="grid size-8 shrink-0 cursor-pointer place-items-center border border-border bg-[var(--surface)] text-[var(--foreground)] transition-[background-color,border-color,color] duration-150 hover:bg-[var(--surface-2)]"
      >
        {dark ? <Moon aria-hidden="true" className="size-4" /> : <Sun aria-hidden="true" className="size-4" />}
      </button>
      {children}
    </div>
  );
}

/* The gear is drawn inline so the block has no icon-package dependency on the app's family: it is a
   16 px stroke glyph, the same weight as the Phosphor regular set the family uses. */
function Gear({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      stroke="currentColor"
      strokeWidth="16"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="128" cy="128" r="40" />
      <path d="M130.05 220h-4.1a16 16 0 0 1-16-16v-1.94a7.92 7.92 0 0 0-4.08-6.91l-4-2.31a7.9 7.9 0 0 0-8 0l-1.68.94a16 16 0 0 1-21.85-5.86l-2.05-3.55a16 16 0 0 1 5.86-21.85l1.94-1.11a7.92 7.92 0 0 0 4-6.91v-4.62a7.9 7.9 0 0 0-4-6.91l-1.94-1.11a16 16 0 0 1-5.86-21.85l2.05-3.55a16 16 0 0 1 21.85-5.86l1.68.94a7.9 7.9 0 0 0 8 0l4-2.31a7.92 7.92 0 0 0 4.08-6.91V52a16 16 0 0 1 16-16h4.1a16 16 0 0 1 16 16v1.94a7.92 7.92 0 0 0 4.08 6.91l4 2.31a7.9 7.9 0 0 0 8 0l1.68-.94a16 16 0 0 1 21.85 5.86l2.05 3.55a16 16 0 0 1-5.86 21.85l-1.94 1.11a7.92 7.92 0 0 0-4 6.91v4.62a7.9 7.9 0 0 0 4 6.91l1.94 1.11a16 16 0 0 1 5.86 21.85l-2.05 3.55a16 16 0 0 1-21.85 5.86l-1.68-.94a7.9 7.9 0 0 0-8 0l-4 2.31a7.92 7.92 0 0 0-4.08 6.91V204a16 16 0 0 1-16 16Z" />
    </svg>
  );
}

/* The two glyphs, inline for the same reason: no app should need `@phosphor-icons/react` installed to
   render its own chrome. */
function Sun({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={className} {...props}>
      <path d="M120 40V16a8 8 0 0 1 16 0v24a8 8 0 0 1-16 0Zm72 88a64 64 0 1 1-64-64 64.07 64.07 0 0 1 64 64Zm-16 0a48 48 0 1 0-48 48 48.05 48.05 0 0 0 48-48ZM58.34 69.66a8 8 0 0 0 11.32-11.32l-16-16a8 8 0 0 0-11.32 11.32Zm0 116.68-16 16a8 8 0 0 0 11.32 11.32l16-16a8 8 0 0 0-11.32-11.32Zm139.32 16a8 8 0 0 0 11.32-11.32l-16-16a8 8 0 0 0-11.32 11.32ZM232 120h-24a8 8 0 0 0 0 16h24a8 8 0 0 0 0-16ZM48 120H24a8 8 0 0 0 0 16h24a8 8 0 0 0 0-16Zm171.66-50.34-16 16a8 8 0 0 0 11.32 11.32l16-16a8 8 0 0 0-11.32-11.32ZM128 192a8 8 0 0 0-8 8v24a8 8 0 0 0 16 0v-24a8 8 0 0 0-8-8Z" />
    </svg>
  );
}

function Moon({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={className} {...props}>
      <path d="M233.54 142.24a8 8 0 0 0-9.34-5.6 88.06 88.06 0 0 1-104.84-104.84 8 8 0 0 0-9.9-9.9 96.06 96.06 0 1 0 124.08 124.08 8 8 0 0 0 0-3.74Z" />
    </svg>
  );
}
