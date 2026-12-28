"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";
import { Star } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The review summary from a product page: big average with stars that fill
 * to the exact fraction, and a bar per star level that grows in on view.
 * Bars are buttons, so they can filter your review list.
 */
function RatingBars({ counts, onFilter, value: selected, className }: { /** Counts for 5, 4, 3, 2, 1 stars. */ counts: [number, number, number, number, number]; onFilter?: (stars: number | null) => void; value?: number | null; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const total = counts.reduce((a, b) => a + b, 0);
  const avg = total ? counts.reduce((a, c, i) => a + c * (5 - i), 0) / total : 0;
  const max = Math.max(...counts, 1);

  return (
    <div ref={ref} data-slot="rating-bars" className={cn("grid items-center gap-6 sm:grid-cols-[auto_1fr]", className)}>
      <div className="grid justify-items-center gap-1 sm:justify-items-start">
        <p className="text-5xl font-semibold tabular-nums">{avg.toFixed(1)}</p>
        <div className="relative flex" role="img" aria-label={`${avg.toFixed(1)} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="relative">
              <Star className="size-5 text-muted-foreground/30" fill="currentColor" strokeWidth={0} />
              <motion.span className="absolute inset-0 overflow-hidden" initial={{ width: reduce ? `${Math.max(0, Math.min(1, avg - i)) * 100}%` : "0%" }} animate={{ width: seen ? `${Math.max(0, Math.min(1, avg - i)) * 100}%` : "0%" }} transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : i * 0.08 }}>
                <Star className="size-5 text-amber-400" fill="currentColor" strokeWidth={0} />
              </motion.span>
            </span>
          ))}
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">{total.toLocaleString("en-US")} reviews</p>
      </div>
      <ul className="grid gap-1.5">
        {counts.map((c, i) => {
          const stars = 5 - i;
          const on = selected === stars;
          return (
            <li key={stars}>
              <button type="button" aria-pressed={on} disabled={!onFilter} onClick={() => onFilter?.(on ? null : stars)} aria-label={`${stars} stars: ${c} reviews`} className={cn("grid w-full grid-cols-[2.5rem_1fr_3rem] items-center gap-3 rounded-md px-1 py-0.5 text-sm outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring enabled:hover:bg-accent", selected && !on && "opacity-40")}>
                <span className="flex items-center gap-1 tabular-nums text-muted-foreground">{stars}<Star className="size-3" fill="currentColor" strokeWidth={0} /></span>
                <span className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.span className="block h-full origin-left rounded-full bg-amber-400" initial={{ scaleX: reduce ? c / max : 0 }} animate={{ scaleX: seen ? c / max : 0 }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.7, bounce: 0.1, delay: i * 0.07 }} />
                </span>
                <span className="text-right text-xs tabular-nums text-muted-foreground">{total ? Math.round((c / total) * 100) : 0}%</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { RatingBars };
