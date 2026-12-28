"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A metric card with a sparkline that draws itself in, a filled area under
 * it, and a delta badge. Hover the line to read any point; the number above
 * switches to that value.
 */
function SparklineCard({ label, data, format = (n: number) => n.toLocaleString("en-US"), points, color = "var(--primary)", invert = false, className }: { label: string; data: number[]; format?: (n: number) => string; /** Labels for each point, e.g. dates. */ points?: string[]; color?: string; /** Lower is better (e.g. churn). */ invert?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const [hi, setHi] = React.useState<number | null>(null);
  const id = React.useId().replace(/:/g, "");
  const W = 200, H = 56;
  const min = Math.min(...data), max = Math.max(...data);
  const xy = data.map((v, i) => [(i / (data.length - 1)) * W, H - 4 - ((v - min) / (max - min || 1)) * (H - 8)] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = data[data.length - 1], first = data[0];
  const delta = first ? ((last - first) / Math.abs(first)) * 100 : 0;
  const good = invert ? delta <= 0 : delta >= 0;
  const shown = hi !== null ? data[hi] : last;

  return (
    <div ref={ref} data-slot="sparkline-card" className={cn("grid gap-3 rounded-2xl border bg-card p-4", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tabular-nums" aria-live="polite">{format(shown)}</p>
          <p className="h-4 text-xs text-muted-foreground">{hi !== null && points ? points[hi] : ""}</p>
        </div>
        <span className={cn("flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums", good ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-400" : "bg-red-500/15 text-red-700 dark:text-red-400")}>
          {delta >= 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
          {Math.abs(delta).toFixed(1)}%
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={`${label} trend from ${format(first)} to ${format(last)}`} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHi(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - r.left) / r.width) * (data.length - 1))))); }} onPointerLeave={() => setHi(null)}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.25} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
        <motion.path d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: seen ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.5 }} />
        <motion.path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: seen ? 1 : 0 }} transition={{ duration: reduce ? 0 : 1, ease: "easeOut" }} />
        {hi !== null && (
          <g>
            <line x1={xy[hi][0]} x2={xy[hi][0]} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.15} />
            <circle cx={xy[hi][0]} cy={xy[hi][1]} r={3.5} fill={color} stroke="var(--card)" strokeWidth={2} />
          </g>
        )}
      </svg>
    </div>
  );
}

export { SparklineCard };
