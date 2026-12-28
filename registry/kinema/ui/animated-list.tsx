"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A feed where new items drop in at the top on a spring and older ones slide
 * down, capped at `max`. Feed it items over time, or set `demo` to cycle a
 * list on an interval (good for "live activity" panels).
 */
function AnimatedList<T extends { id: string }>({ items, render, max = 5, demo = false, interval = 1800, className }: { items: T[]; render: (item: T) => React.ReactNode; max?: number; demo?: boolean; interval?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = React.useState<(T & { _k: string })[]>(() => (demo ? [] : items.slice(0, max).map((i) => ({ ...i, _k: i.id }))));
  React.useEffect(() => { if (!demo) setShown(items.slice(0, max).map((i) => ({ ...i, _k: i.id }))); }, [items, max, demo]);
  React.useEffect(() => {
    if (!demo || !items.length) return;
    let n = 0;
    const push = () => { const it = items[n % items.length]; setShown((s) => [{ ...it, _k: `${it.id}-${n}` }, ...s].slice(0, max)); n++; };
    push();
    const t = setInterval(push, interval);
    return () => { clearInterval(t); };
  }, [demo, items, max, interval]);
  return (
    <ul data-slot="animated-list" className={cn("grid gap-2", className)} aria-live="polite">
      <AnimatePresence initial={false}>
        {shown.map((i) => (
          <motion.li key={i._k} layout={!reduce} initial={reduce ? false : { opacity: 0, y: -24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.3 }}>
            {render(i)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export { AnimatedList };
