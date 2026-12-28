"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Ring = { id: string; label: string; value: number; goal: number; color: string; unit?: string };

/**
 * Concentric progress rings like a fitness watch. They wind up when scrolled
 * into view, keep going past a full lap with a darker overlap when you beat
 * the goal, and hovering a ring lifts it and shows its numbers.
 */
function ActivityRings({ rings, size = 200, stroke = 18, legend = true, className }: { rings: Ring[]; size?: number; stroke?: number; legend?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const [hover, setHover] = React.useState<string | null>(null);
  const gap = 3;
  const c = size / 2;

  return (
    <div ref={ref} data-slot="activity-rings" className={cn("flex flex-wrap items-center gap-6", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={rings.map((r) => `${r.label} ${r.value} of ${r.goal}${r.unit ? " " + r.unit : ""}`).join(", ")} className="-rotate-90 overflow-visible">
        {rings.map((r, i) => {
          const rad = c - stroke / 2 - i * (stroke + gap);
          const p = r.value / r.goal;
          const laps = Math.min(p, 2);
          const dim = hover && hover !== r.id;
          return (
            <g key={r.id} onPointerEnter={() => setHover(r.id)} onPointerLeave={() => setHover(null)} style={{ opacity: dim ? 0.35 : 1, transition: "opacity .2s" }}>
              <circle cx={c} cy={c} r={rad} fill="none" stroke={r.color} strokeOpacity={0.18} strokeWidth={stroke} />
              <motion.circle cx={c} cy={c} r={rad} fill="none" stroke={r.color} strokeWidth={hover === r.id ? stroke + 3 : stroke} strokeLinecap="round" pathLength={1} initial={{ pathLength: reduce ? Math.min(laps, 1) : 0 }} animate={{ pathLength: seen ? Math.min(laps, 1) : 0 }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 1.2, bounce: 0.15, delay: i * 0.12 }} />
              {laps > 1 && (
                <motion.circle cx={c} cy={c} r={rad} fill="none" stroke={r.color} strokeWidth={stroke} strokeLinecap="round" pathLength={1} style={{ filter: "brightness(0.75) drop-shadow(0 0 3px rgba(0,0,0,.35))" }} initial={{ pathLength: reduce ? laps - 1 : 0 }} animate={{ pathLength: seen ? laps - 1 : 0 }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.9, bounce: 0.1, delay: 1 + i * 0.12 }} />
              )}
            </g>
          );
        })}
      </svg>
      {legend && (
        <ul className="grid gap-3">
          {rings.map((r) => (
            <li key={r.id} onPointerEnter={() => setHover(r.id)} onPointerLeave={() => setHover(null)} className={cn("grid transition-opacity", hover && hover !== r.id && "opacity-40")}>
              <span className="text-xs text-muted-foreground">{r.label}</span>
              <span className="text-xl font-semibold tabular-nums" style={{ color: r.color }}>
                {r.value.toLocaleString("en-US")}<span className="text-sm text-muted-foreground">/{r.goal.toLocaleString("en-US")}{r.unit ? ` ${r.unit}` : ""}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { ActivityRings };
