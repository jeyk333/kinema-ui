"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A button that sends a ripple out from exactly where you pressed (or from
 * the centre for keyboard presses) and squashes slightly. A classic, done
 * with springs and without layout shift.
 */
function RippleButton({ children, variant = "solid", className, onPointerDown, onKeyDown, ...props }: React.ComponentProps<"button"> & { variant?: "solid" | "outline" | "ghost" }) {
  const reduce = useReducedMotion();
  const [ripples, setRipples] = React.useState<{ id: number; x: number; y: number; s: number }[]>([]);
  const n = React.useRef(0);
  const add = (el: HTMLElement, x?: number, y?: number) => {
    if (reduce) return;
    const r = el.getBoundingClientRect();
    const px = x === undefined ? r.width / 2 : x - r.left, py = y === undefined ? r.height / 2 : y - r.top;
    const s = Math.hypot(Math.max(px, r.width - px), Math.max(py, r.height - py)) * 2;
    setRipples((l) => [...l, { id: n.current++, x: px, y: py, s }]);
  };
  return (
    <motion.button
      data-slot="ripple-button"
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", visualDuration: 0.2, bounce: 0.4 }}
      onPointerDown={(e) => { add(e.currentTarget, e.clientX, e.clientY); onPointerDown?.(e); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") add(e.currentTarget); onKeyDown?.(e); }}
      className={cn(
        "relative inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-xl px-5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        variant === "solid" && "bg-primary text-primary-foreground",
        variant === "outline" && "border bg-background",
        variant === "ghost" && "hover:bg-accent",
        className
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span key={r.id} aria-hidden="true" className={cn("pointer-events-none absolute rounded-full", variant === "solid" ? "bg-white/35" : "bg-primary/20")} style={{ left: r.x - r.s / 2, top: r.y - r.s / 2, width: r.s, height: r.s }} initial={{ scale: 0, opacity: 1 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.6, ease: "easeOut" }} onAnimationComplete={() => setRipples((l) => l.filter((x) => x.id !== r.id))} />
        ))}
      </AnimatePresence>
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}

export { RippleButton };
