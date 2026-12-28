"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type UptimeDay = { date: string; uptime: number; note?: string };

const tone = (u: number) => (u >= 99.9 ? "bg-emerald-500" : u >= 99 ? "bg-lime-500" : u >= 95 ? "bg-amber-500" : "bg-red-500");

/**
 * The status-page strip: one bar per day, coloured by uptime. Bars rise in a
 * wave on view; hover or arrow through them to read the day, its uptime and
 * any incident note.
 */
function UptimeBars({ name, days, className }: { name: string; days: UptimeDay[]; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const [hi, setHi] = React.useState<number | null>(null);
  const avg = days.reduce((a, d) => a + d.uptime, 0) / (days.length || 1);
  const cur = hi !== null ? days[hi] : null;

  return (
    <div ref={ref} data-slot="uptime-bars" className={cn("grid gap-2", className)}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="flex items-center gap-2 font-medium">
          <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-emerald-500" /></span>
          {name}
        </span>
        <span className="tabular-nums text-muted-foreground">{avg.toFixed(2)}% uptime</span>
      </div>
      <div
        role="group"
        aria-label={`${name}, daily uptime for the last ${days.length} days`}
        className="relative flex h-9 items-end gap-[2px]"
        onPointerLeave={() => setHi(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const n = Math.max(0, Math.min(days.length - 1, (hi ?? days.length - 1) + (e.key === "ArrowRight" ? 1 : -1)));
            setHi(n);
            (e.currentTarget.children[n] as HTMLElement)?.focus();
          }
        }}
      >
        {days.map((d, i) => (
          <motion.span
            key={d.date}
            role="img"
            tabIndex={i === (hi ?? days.length - 1) ? 0 : -1}
            aria-label={`${d.date}: ${d.uptime}%${d.note ? `, ${d.note}` : ""}`}
            onPointerEnter={() => setHi(i)}
            onFocus={() => setHi(i)}
            className={cn("h-full flex-1 origin-bottom rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring", tone(d.uptime), hi !== null && hi !== i && "opacity-50")}
            initial={{ scaleY: reduce ? 1 : 0.1 }}
            animate={{ scaleY: seen ? (hi === i ? 1.15 : 1) : 0.1 }}
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.5, bounce: 0.3, delay: hi === null && seen ? i * 0.008 : 0 }}
          />
        ))}
        <AnimatePresence>
          {cur && hi !== null && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="pointer-events-none absolute bottom-full z-10 mb-2 w-48 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg"
              style={{ left: `clamp(6rem, ${((hi + 0.5) / days.length) * 100}%, calc(100% - 6rem))` }}
            >
              <p className="font-medium">{cur.date}</p>
              <p className="tabular-nums text-muted-foreground">{cur.uptime}% uptime</p>
              {cur.note && <p className="mt-1 text-foreground">{cur.note}</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground" aria-hidden="true">
        <span>{days.length} days ago</span>
        <span>Today</span>
      </div>
    </div>
  );
}

export { UptimeBars };
