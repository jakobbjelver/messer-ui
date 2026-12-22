"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "@phosphor-icons/react/dist/ssr";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPortal,
  SheetTitle,
} from "@/components/ui/sheet";

/**
 * The one detail panel.
 *
 * Every app needs the same panel and every app built its own: Messer Sound's opens in 280 ms with a
 * scrim, a drag handle on a phone and a sticky footer; Messer Frame's used the stock atom at 500 ms
 * with a hand-written header and no scrim. Both were "the sheet atom", which is why they differed.
 * This block is the shape, extracted from the implementation Jakob named as the reference.
 *
 * What it owns: the scrim (one portal before the content, so the panel paints above it), the side
 * (`auto` = right from 900 px, bottom below it), the motion (280 in / 180 out, `--ease`), the drag
 * handle and its commit rule, the sticky footer with the safe area, the scroll region and its edge
 * fades, the close control, and the focus rule (the panel does not steal focus and open a tooltip).
 *
 * What the app owns: everything inside `children` and `footer`.
 */

const WIDTH = { sm: "w-[400px] max-w-[400px]", md: "w-[440px] max-w-[440px]", lg: "w-[520px] max-w-[520px]" } as const;

/** The canon breakpoint: a panel is a sidebar from 900 px, a bottom sheet below it. */
function useWide() {
  const [wide, setWide] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia("(min-width: 900px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export type PanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Always required: it is the panel's accessible name even when the visible header is a hero. */
  title: string;
  description?: string;
  /** A visible header row (title, meta, actions). Without it the title is `sr-only`. */
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  side?: "auto" | "right" | "bottom";
  width?: keyof typeof WIDTH;
  /** `false` keeps the app's transport usable while the panel is open (the canon's media surfaces). */
  modal?: boolean;
  drag?: boolean;
  /** The panel hosts its own scrollers (tabs), so the block must not add a second one. */
  tabbed?: boolean;
  /** The one persistent control that must stay live and un-covered on a phone (e.g. ".bar"). */
  keepLive?: string;
  closeButton?: boolean;
  className?: string;
};

export function Panel({
  open,
  onOpenChange,
  title,
  description,
  header,
  children,
  footer,
  side = "auto",
  width = "md",
  modal = true,
  drag = true,
  tabbed = false,
  keepLive,
  closeButton = true,
  className,
}: PanelProps) {
  const wide = useWide();
  const resolved = side === "auto" ? (wide ? "right" : "bottom") : side;

  // A modal panel freezes the page behind it; the scrim covers the app bar too.
  useEffect(() => {
    if (!open || !modal) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [open, modal]);
  const draggable = drag && resolved === "bottom";

  // Drag-to-dismiss commits on distance OR velocity. The gesture starts on the handle only, so it can
  // never fight the content's own scroll.
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Scroll-edge shade: the bands live on a wrapper over the scroller, so content
  // (images included) passes under them and they never scroll away.
  useEffect(() => {
    if (!open || tabbed) return;
    const el = bodyRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const update = () => {
      wrap.toggleAttribute("data-edge-t", el.scrollTop > 2);
      wrap.toggleAttribute("data-edge-b", el.scrollTop + el.clientHeight < el.scrollHeight - 2);
    };
    const onScroll = () => requestAnimationFrame(update);
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    update();
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
    };
  }, [open, tabbed, children]);
  const gesture = useRef<{ y: number; t: number; live: boolean } | null>(null);

  // One drag-to-dismiss leaves dragY at innerHeight; without this reset the
  // next open of ANY Panel mounts already translated off the bottom of the
  // screen (measured top = 962px in an 844px viewport).
  useEffect(() => {
    if (!open) {
      setDragY(0);
      setDragging(false);
      gesture.current = null;
    }
  }, [open]);

  const dragStart = (event: React.PointerEvent) => {
    gesture.current = { y: event.clientY, t: performance.now(), live: true };
    setDragging(true);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };
  const dragMove = (event: React.PointerEvent) => {
    if (!gesture.current?.live) return;
    setDragY(Math.max(0, event.clientY - gesture.current.y));
  };
  const dragEnd = (event: React.PointerEvent) => {
    const g = gesture.current;
    if (!g?.live) return;
    g.live = false;
    setDragging(false);
    const dy = Math.max(0, event.clientY - g.y);
    const velocity = dy / Math.max(1, performance.now() - g.t);
    if (dy > 90 || velocity > 0.6) {
      setDragY(window.innerHeight);
      window.setTimeout(() => onOpenChange(false), 170);
      return;
    }
    setDragY(0);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={modal}>
      {/* The scrim is its own portal, before the content's: a fixed element inside the panel would be
          positioned against the panel's enter transform, and the content portal is appended after
          this one, so the panel paints above it. Dismisses on press, like a modal backdrop.
          The fixed element itself is transparent and the veil sits on a child: Safari 26 tints its
          status bar from a fixed element's background-color at the edge, and a backdrop-filter on
          that element stops the sampling — either way the page's own tint would lose to this box. */}
      <SheetPortal>
        <div
          data-slot="panel-scrim"
          className="fixed inset-0 z-50"
          onClick={() => onOpenChange(false)}
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-black/40 supports-backdrop-filter:backdrop-blur-sm" />
        </div>
      </SheetPortal>
      <SheetContent
        data-slot="panel"
        side={resolved}
        style={
          dragY > 0 || dragging
            ? {
                transform: `translateY(${dragY}px)`,
                transition: dragging ? "none" : "transform 200ms var(--ease, ease)",
              }
            : undefined
        }
        // Radix focuses the first tabbable element on open. Inside a key panel that is an info tip,
        // and a focused tooltip trigger opens — the panel came up already explaining itself.
        onOpenAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (keepLive && (event.target as HTMLElement).closest(keepLive)) event.preventDefault();
        }}
        className={[
          "flex flex-col gap-0 overflow-hidden border-[var(--border-strong)] bg-[var(--surface)] p-0",
          "shadow-(--shadow-pop) ease-(--ease)",
          "data-[state=open]:duration-[280ms] data-[state=closed]:duration-[180ms]",
          resolved === "right" ? `${WIDTH[width]} sm:max-w-none` : "max-h-[86dvh] w-full",
          className ?? "",
        ].join(" ").trim()}
      >
        {draggable ? (
          <div
            data-slot="panel-grab"
            className="grid h-[18px] flex-none cursor-grab touch-none place-items-center active:cursor-grabbing"
            onPointerDown={dragStart}
            onPointerMove={dragMove}
            onPointerUp={dragEnd}
            onPointerCancel={dragEnd}
          >
            <span aria-hidden="true" className="mt-2 h-1 w-9 bg-[var(--border-strong)]" />
          </div>
        ) : null}

        {header ? (
          <SheetHeader
            data-slot="panel-header"
            className="flex-row items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4 text-left"
          >
            <div className="grid min-w-0 gap-1">{header}</div>
            {closeButton ? <CloseButton onClose={() => onOpenChange(false)} /> : null}
          </SheetHeader>
        ) : (
          <SheetHeader className="sr-only">
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description ?? title}</SheetDescription>
          </SheetHeader>
        )}

        {!header && closeButton ? (
          <div className="absolute right-3 top-3 z-10">
            <CloseButton onClose={() => onOpenChange(false)} />
          </div>
        ) : null}

        {tabbed ? (
          children
        ) : (
          <div data-slot="panel-scrollwrap" ref={wrapRef} className="relative min-h-0 flex-auto">
            <div data-slot="panel-body" ref={bodyRef} className="min-h-0 overflow-y-auto overflow-x-hidden">
              {children}
            </div>
          </div>
        )}

        {footer ? (
          <SheetFooter
            data-slot="panel-footer"
            className="sticky bottom-0 mt-auto flex-row items-center gap-2 border-[var(--border)] bg-[var(--surface)] px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3"
          >
            {footer}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="inline-grid size-7 shrink-0 place-items-center border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-2)] transition-colors duration-150 hover:text-[var(--foreground)]"
    >
      <X size={14} aria-hidden="true" />
    </button>
  );
}
