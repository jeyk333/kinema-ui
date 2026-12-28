"use client";

import * as React from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A circular progress meter with the percentage counting up in the middle.
 * The ring changes colour by thresholds (red, amber, green, or your own) and
 * winds up when it scrolls into view.
 */
function ProgressCircle({ value, size = 120, stroke = 10, label, thresholds = [[0, "oklch(0.63 0.22 25)"], [40, "oklch(0.75 0.16 70)"], [75, "oklch(0.68 0.17 150)"]], className }: { value: number; size?: number; stroke?: number; label?: string; /** [min percent, colour] pairs, ascending. */ thresholds?: [number, string][]; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `${Math.round(v)}`);
  const len = useTransform(mv, (x) => x / 100);
  const v = Math.max(0, Math.min(100, value));
  React.useEffect(() => {
    if (!seen) return;
    const c = animate(mv, v, reduce ? { duration: 0 } : { type: "spring", visualDuration: 1, bounce: 0.1 });
    return () => { c.stop(); };
  }, [seen, v, mv, reduce]);
  const color = [...thresholds].reverse().find(([t]) => v >= t)?.[1] ?? "var(--primary)";
  const r = (size - stroke) / 2;

  return (
    <div ref={ref} data-slot="progress-circle" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={label ?? "Progress"} className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" style={{ pathLength: len, transition: "stroke .4s" }} />
      </svg>
      <div className="grid justify-items-center" aria-hidden="true">
        <span className="flex items-baseline font-semibold tabular-nums" style={{ fontSize: size * 0.24 }}><motion.span>{text}</motion.span><span className="text-[0.5em] text-muted-foreground">%</span></span>
        {label && <span className="text-xs text-muted-foreground" style={{ fontSize: Math.max(10, size * 0.09) }}>{label}</span>}
      </div>
    </div>
  );
}

export { ProgressCircle };
