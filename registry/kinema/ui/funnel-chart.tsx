"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Stage = { id: string; label: string; value: number };

/**
 * A conversion funnel you can read at a glance. Each stage is a column, the
 * flow between them narrows on a spring, and the drop-off between stages is
 * labelled. Hover a stage to see what was lost getting there.
 */
function FunnelChart({
  data,
  color = "var(--foreground)",
  height = 260,
  format = (n) => n.toLocaleString("en-US"),
  className,
}: {
  data: Stage[];
  color?: string;
  height?: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [active, setActive] = React.useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);
  const n = data.length;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.6, bounce: 0.15 };

  return (
    <div data-slot="funnel-chart" className={cn("w-full", className)} onPointerLeave={() => setActive(null)}>
      <div className="relative" style={{ height }}>
        {/* Ribbon between columns */}
        <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${n * 100} 100`} preserveAspectRatio="none" aria-hidden="true">
          {data.slice(0, -1).map((d, i) => {
            const a = d.value / max;
            const b = data[i + 1].value / max;
            const x0 = i * 100 + 60;
            const x1 = (i + 1) * 100;
            const top0 = 100 - a * 100;
            const top1 = 100 - b * 100;
            const path = `M${x0},${top0} C${x0 + 25},${top0} ${x1 - 25},${top1} ${x1},${top1} L${x1},100 L${x0},100 Z`;
            return (
              <motion.path
                key={d.id}
                fill={color}
                initial={reduce ? false : { d: `M${x0},100 C${x0 + 25},100 ${x1 - 25},100 ${x1},100 L${x1},100 L${x0},100 Z` }}
                animate={{ d: path, opacity: active === null || active === i + 1 || active === i ? 0.14 : 0.06 }}
                transition={{ ...spring, delay: reduce ? 0 : 0.1 + i * 0.07 }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {data.map((d, i) => {
            const pct = d.value / max;
            const prev = data[i - 1];
            const conv = prev ? d.value / prev.value : 1;
            return (
              <button
                key={d.id}
                type="button"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${d.label}: ${format(d.value)}${prev ? `, ${Math.round(conv * 100)}% of ${prev.label}` : ""}`}
                className="group relative flex h-full flex-col justify-end outline-none"
              >
                <motion.span
                  className="relative w-[60%] rounded-t-md group-focus-visible:ring-2 group-focus-visible:ring-ring/60"
                  style={{ background: color }}
                  initial={reduce ? false : { height: "0%" }}
                  animate={{ height: `${pct * 100}%`, opacity: active === null || active === i ? 1 : 0.45 }}
                  transition={{ ...spring, delay: reduce ? 0 : i * 0.07 }}
                />
                <AnimatePresence>
                  {active === i && prev && (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute left-0 w-[60%] text-center text-[11px] font-medium text-destructive"
                      style={{ bottom: `calc(${pct * 100}% + 4px)` }}
                    >
                      −{format(prev.value - d.value)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-3 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {data.map((d, i) => {
          const prev = data[i - 1];
          return (
            <div key={d.id} className={cn("min-w-0 pr-2 transition-opacity", active !== null && active !== i && "opacity-50")}>
              <div className="truncate text-xs text-muted-foreground">{d.label}</div>
              <div className="text-sm font-semibold tabular-nums">{format(d.value)}</div>
              <div className="text-[11px] text-muted-foreground tabular-nums">{prev ? `${Math.round((d.value / prev.value) * 100)}% from last` : "Start"}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { FunnelChart };
export type { Stage as FunnelStage };
