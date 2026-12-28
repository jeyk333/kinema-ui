"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A Pinterest-style masonry layout that balances columns by height (not just
 * order), re-flows on resize with springs, and fades new items in as they
 * arrive. Items keep their place when columns change where possible.
 */
function MasonryGrid<T extends { id: string; height: number }>({ items, render, minColumn = 220, gap = 12, className }: { items: T[]; render: (item: T) => React.ReactNode; /** Smallest column width in px. */ minColumn?: number; gap?: number; className?: string }) {
  const reduce = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(900);
  React.useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(box.current!);
    return () => { ro.disconnect(); };
  }, []);
  const cols = Math.max(1, Math.floor((w + gap) / (minColumn + gap)));
  const colW = (w - gap * (cols - 1)) / cols;
  const heights = new Array(cols).fill(0);
  const placed = items.map((it) => {
    const c = heights.indexOf(Math.min(...heights));
    const pos = { x: c * (colW + gap), y: heights[c] };
    heights[c] += it.height + gap;
    return { it, ...pos };
  });
  const total = Math.max(0, ...heights) - gap;

  return (
    <div ref={box} data-slot="masonry-grid" className={cn("relative w-full", className)} style={{ height: total }}>
      <AnimatePresence initial={false}>
        {placed.map(({ it, x, y }) => (
          <motion.div key={it.id} className="absolute left-0 top-0" style={{ width: colW, height: it.height }} initial={reduce ? false : { opacity: 0, scale: 0.9, x, y: y + 20 }} animate={{ opacity: 1, scale: 1, x, y }} exit={{ opacity: 0, scale: 0.9 }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.45, bounce: 0.15 }}>
            {render(it)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export { MasonryGrid };
