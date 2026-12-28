"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type SlopeItem = { id: string; label: string; before: number; after: number };

/**
 * Before and after, side by side. Each line climbs or falls between two
 * moments, coloured by direction, and hovering one pulls it forward with its
 * change. Great for rankings, prices and survey results.
 */
function SlopeChart({
  data,
  labels = ["Before", "After"],
  height = 300,
  up = "oklch(0.68 0.16 150)",
  down = "oklch(0.64 0.2 25)",
  format = (n) => n.toLocaleString("en-US"),
  className,
}: {
  data: SlopeItem[];
  labels?: [string, string];
  height?: number;
  up?: string;
  down?: string;
  format?: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = React.useState<string | null>(null);
  const vals = data.flatMap((d) => [d.before, d.after]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const y = (v: number) => 20 + (1 - (v - lo) / (hi - lo || 1)) * (height - 40);
  const W = 520;
  const x0 = 150;
  const x1 = W - 150;

  return (
    <div data-slot="slope-chart" className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full overflow-visible" role="group" aria-label={`Slope chart from ${labels[0]} to ${labels[1]}`}>
        <text x={x0} y={8} textAnchor="middle" className="fill-muted-foreground text-[11px] font-medium">{labels[0]}</text>
        <text x={x1} y={8} textAnchor="middle" className="fill-muted-foreground text-[11px] font-medium">{labels[1]}</text>
        <line x1={x0} x2={x0} y1={16} y2={height - 16} className="stroke-border" />
        <line x1={x1} x2={x1} y1={16} y2={height - 16} className="stroke-border" />
        {[...data]
          .sort((a, b) => (a.id === hover ? 1 : b.id === hover ? -1 : 0))
          .map((d, i) => {
            const rise = d.after >= d.before;
            const color = rise ? up : down;
            const dim = hover && hover !== d.id;
            const chg = d.before ? ((d.after - d.before) / Math.abs(d.before)) * 100 : 0;
            return (
              <g
                key={d.id}
                tabIndex={0}
                role="button"
                aria-label={`${d.label}: ${format(d.before)} to ${format(d.after)}, ${chg >= 0 ? "up" : "down"} ${Math.abs(Math.round(chg))}%`}
                onPointerEnter={() => setHover(d.id)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(d.id)}
                onBlur={() => setHover(null)}
                className="cursor-pointer outline-none"
                style={{ opacity: dim ? 0.2 : 1, transition: "opacity .2s" }}
              >
                <motion.line x1={x0} y1={y(d.before)} stroke={color} strokeWidth={hover === d.id ? 3 : 2} initial={reduce ? false : { x2: x0, y2: y(d.before) }} animate={{ x2: x1, y2: y(d.after) }} transition={{ type: "spring", visualDuration: 0.8, bounce: 0.1, delay: reduce ? 0 : i * 0.05 }} />
                <circle cx={x0} cy={y(d.before)} r={4} fill={color} />
                <motion.circle r={4} fill={color} initial={reduce ? false : { cx: x0, cy: y(d.before) }} animate={{ cx: x1, cy: y(d.after) }} transition={{ type: "spring", visualDuration: 0.8, bounce: 0.1, delay: reduce ? 0 : i * 0.05 }} />
                <text x={x0 - 10} y={y(d.before)} dy="0.35em" textAnchor="end" className="fill-foreground text-[12px]">
                  {d.label} <tspan className="fill-muted-foreground">{format(d.before)}</tspan>
                </text>
                <motion.text x={x1 + 10} dy="0.35em" className="fill-foreground text-[12px] tabular-nums" initial={reduce ? false : { opacity: 0, y: y(d.after) }} animate={{ opacity: 1, y: y(d.after) }} transition={{ delay: reduce ? 0 : 0.5 + i * 0.05 }}>
                  {format(d.after)}
                  <tspan fill={color} dx={6} className="text-[11px]">
                    {chg >= 0 ? "▲" : "▼"} {Math.abs(Math.round(chg))}%
                  </tspan>
                </motion.text>
              </g>
            );
          })}
      </svg>
    </div>
  );
}

export { SlopeChart };
export type { SlopeItem };
