"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Day = { date: string; count: number };

const DAY = 86_400_000;
const SHADES = {
  success: ["bg-muted", "bg-success/25", "bg-success/50", "bg-success/75", "bg-success"],
  primary: ["bg-muted", "bg-primary/25", "bg-primary/50", "bg-primary/75", "bg-primary"],
  warning: ["bg-muted", "bg-warning/25", "bg-warning/50", "bg-warning/75", "bg-warning"],
};
const parse = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const monthName = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
const longDate = (t: number) => new Date(t).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/**
 * A contribution grid that fills in with a diagonal wave. Hover, tap or use
 * the arrow keys to read any day. Five shades, scaled to your data.
 */
function ActivityHeatmap({
  data,
  end,
  weeks = 26,
  unit = "contribution",
  tone = "success",
  cell = 12,
  className,
}: {
  data: Day[];
  /** Last day shown (YYYY-MM-DD). Defaults to the latest date in data. */
  end?: string;
  weeks?: number;
  /** Singular noun for the tooltip, e.g. "commit". */
  unit?: string;
  tone?: "success" | "primary" | "warning";
  /** Cell size in px. */
  cell?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const counts = React.useMemo(() => new Map(data.map((d) => [d.date, d.count])), [data]);
  const last = end ? parse(end) : data.length ? Math.max(...data.map((d) => parse(d.date))) : Date.UTC(2026, 0, 1);
  // Columns are weeks starting Sunday; the last column holds `last`.
  const lastDow = new Date(last).getUTCDay();
  const start = last - (lastDow + (weeks - 1) * 7) * DAY;
  const days = Array.from({ length: weeks * 7 }, (_, i) => start + i * DAY).filter((t) => t <= last);
  const max = Math.max(1, ...days.map((t) => counts.get(iso(t)) ?? 0));
  const level = (c: number) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4)));
  const total = days.reduce((s, t) => s + (counts.get(iso(t)) ?? 0), 0);

  const [focus, setFocus] = React.useState(days.length - 1);
  const [tip, setTip] = React.useState<number | null>(null);
  const cellRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const gap = Math.max(2, Math.round(cell / 4));

  const months: { col: number; label: string }[] = [];
  for (let w = 0; w < weeks; w++) {
    const t = start + w * 7 * DAY;
    const prev = start + (w - 1) * 7 * DAY;
    if (w === 0 || new Date(t).getUTCMonth() !== new Date(prev).getUTCMonth()) {
      const prevLabel = months[months.length - 1];
      if (w < weeks - 1 && (!prevLabel || w - prevLabel.col >= 3)) months.push({ col: w, label: monthName(t + 6 * DAY) });
      else if (prevLabel && w - prevLabel.col < 3 && prevLabel.col === 0) months[months.length - 1] = { col: w, label: monthName(t + 6 * DAY) };
    }
  }

  const go = (i: number) => {
    const to = Math.min(days.length - 1, Math.max(0, i));
    setFocus(to);
    setTip(to);
    cellRefs.current[to]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 7, ArrowLeft: -7 };
    if (e.key in map) {
      e.preventDefault();
      go(focus + map[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      go(days.length - 1);
    } else if (e.key === "Escape") setTip(null);
  };

  const shade = SHADES[tone];
  const tipDay = tip !== null ? days[tip] : null;
  const tipCount = tipDay !== null ? counts.get(iso(tipDay)) ?? 0 : 0;

  return (
    <div data-slot="activity-heatmap" className={cn("grid w-max max-w-full gap-2", className)}>
      <div className="overflow-x-auto pb-1">
        <div className="relative w-max" style={{ paddingTop: cell + 6 }}>
          {months.map((m) => (
            <span key={m.col} className="absolute top-0 text-[11px] text-muted-foreground" style={{ left: m.col * (cell + gap) }}>
              {m.label}
            </span>
          ))}
          <div
            role="group"
            aria-label={`${total} ${unit}s in the last ${weeks} weeks`}
            onKeyDown={onKeyDown}
            className="grid grid-flow-col"
            style={{ gridTemplateRows: `repeat(7, ${cell}px)`, gridAutoColumns: `${cell}px`, gap }}
          >
            {days.map((t, i) => {
              const c = counts.get(iso(t)) ?? 0;
              const col = Math.floor(i / 7);
              const row = i % 7;
              return (
                <motion.button
                  key={t}
                  ref={(el: HTMLButtonElement | null) => {
                    cellRefs.current[i] = el;
                  }}
                  type="button"
                                    tabIndex={i === focus ? 0 : -1}
                  aria-label={`${c} ${unit}${c === 1 ? "" : "s"} on ${longDate(t)}`}
                  data-slot="activity-heatmap-cell"
                  data-level={level(c)}
                  initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: reduce ? 0 : (col + row) * 0.012, type: "spring", visualDuration: 0.35, bounce: 0.35 }}
                  whileHover={{ scale: 1.35 }}
                  onPointerEnter={() => setTip(i)}
                  onPointerLeave={() => setTip((x) => (x === i ? null : x))}
                  onFocus={() => {
                    setFocus(i);
                    setTip(i);
                  }}
                  onBlur={() => setTip((x) => (x === i ? null : x))}
                  className={cn("relative rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ring", shade[level(c)])}
                  style={{ width: cell, height: cell, gridRow: row + 1, gridColumn: col + 1 }}
                />
              );
            })}
          </div>
          <AnimatePresence>
            {tipDay !== null && tip !== null && (
              <motion.div
                key="tip"
                role="tooltip"
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1, left: Math.floor(tip / 7) * (cell + gap) + cell / 2, top: cell + 6 + (tip % 7) * (cell + gap) - 8 }}
                exit={{ opacity: 0, y: 2, scale: 0.98, transition: { duration: 0.1 } }}
                transition={{ type: "spring", visualDuration: 0.22, bounce: 0.15 }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background shadow-lg"
              >
                <b className="font-semibold">{tipCount} {unit}{tipCount === 1 ? "" : "s"}</b> · {longDate(tipDay)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
        <span>
          {total.toLocaleString("en-US")} {unit}s
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          Less
          {shade.map((s, i) => (
            <span key={i} className={cn("rounded-[3px]", s)} style={{ width: cell - 2, height: cell - 2 }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

export { ActivityHeatmap };
export type { Day as ActivityDay };
