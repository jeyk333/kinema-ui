"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

type GooeyItem = { id: string; label: string; icon: React.ReactNode; onSelect?: () => void };

/**
 * A floating action button that splits into liquid bubbles. Each action
 * squeezes out of the main button on a spring and fans along an arc, joined to
 * it by an SVG goo filter until it breaks free. Escape closes, arrow keys move.
 */
function GooeyMenu({
  items,
  direction = "up",
  spread = 90,
  radius = 84,
  label = "Actions",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
}: {
  items: GooeyItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where the arc points. */
  direction?: "up" | "down" | "left" | "right";
  /** Arc width in degrees. 0 lays the actions in a straight line. */
  spread?: number;
  /** Distance from the button in px. */
  radius?: number;
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const filterId = React.useId().replace(/:/g, "");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const base = { up: -90, down: 90, left: 180, right: 0 }[direction];
  const pos = (i: number) => {
    const n = items.length;
    if (spread === 0) {
      const d = radius * 0.8 * (i + 1);
      return { x: Math.cos((base * Math.PI) / 180) * d, y: Math.sin((base * Math.PI) / 180) * d };
    }
    const a = ((base - spread / 2 + (n === 1 ? spread / 2 : (spread / (n - 1)) * i)) * Math.PI) / 180;
    return { x: Math.cos(a) * radius, y: Math.sin(a) * radius };
  };

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) toggleRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
      return;
    }
    if (!open) return;
    const at = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      const fwd = e.key === "ArrowDown" || e.key === "ArrowRight";
      const next = at < 0 ? 0 : (at + (fwd ? 1 : -1) + items.length) % items.length;
      itemRefs.current[next]?.focus();
    }
  };

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.42, bounce: 0.35 };

  return (
    <div ref={rootRef} data-slot="gooey-menu" data-state={open ? "open" : "closed"} onKeyDown={onKeyDown} className={cn("relative inline-grid size-14 place-items-center", className)}>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={filterId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>

      {/* Liquid layer: plain blobs under the goo filter. Icons and buttons sit on top, unfiltered. */}
      <div aria-hidden="true" className="pointer-events-none absolute" style={{ inset: -(radius * 1.6 + 48), filter: `url(#${filterId})` }}>
        <div className="absolute top-1/2 left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
        {items.map((it, i) => {
          const p = pos(i);
          return (
            <motion.div
              key={it.id}
              className="absolute top-1/2 left-1/2 -mt-[22px] -ml-[22px] size-11 rounded-full bg-primary"
              initial={false}
              animate={open ? { x: p.x, y: p.y, scale: 1 } : { x: 0, y: 0, scale: 0.6 }}
              transition={{ ...spring, delay: reduce ? 0 : open ? i * 0.04 : (items.length - i) * 0.025 }}
            />
          );
        })}
      </div>

      <div role="menu" aria-label={label} aria-hidden={!open} className="absolute inset-0">
        {items.map((it, i) => {
          const p = pos(i);
          return (
            <motion.button
              key={it.id}
              ref={(el: HTMLButtonElement | null) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              role="menuitem"
              aria-label={it.label}
              title={it.label}
              tabIndex={open ? 0 : -1}
              data-slot="gooey-menu-item"
              onClick={() => {
                it.onSelect?.();
                close();
              }}
              initial={false}
              animate={open ? { x: p.x, y: p.y, opacity: 1, scale: 1 } : { x: 0, y: 0, opacity: 0, scale: 0.5 }}
              transition={{ ...spring, delay: reduce ? 0 : open ? i * 0.04 + 0.05 : 0 }}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.92 }}
              className={cn(
                "absolute inset-1.5 grid place-items-center rounded-full text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-5",
                !open && "pointer-events-none"
              )}
            >
              {it.icon}
            </motion.button>
          );
        })}
      </div>

      <button
        ref={toggleRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={open ? `Close ${label.toLowerCase()}` : label}
        data-slot="gooey-menu-trigger"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) requestAnimationFrame(() => itemRefs.current[0]?.focus({ preventScroll: true }));
        }}
        className="relative grid size-14 place-items-center rounded-full text-primary-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <motion.svg viewBox="0 0 24 24" className="size-6" animate={{ rotate: open ? 135 : 0 }} transition={spring} aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </motion.svg>
      </button>
    </div>
  );
}

export { GooeyMenu };
export type { GooeyItem };
