"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The satisfying "done" moment: a circle draws itself, fills, the tick
 * strokes in, and a ring of little sparks pops out. Use after payments,
 * submissions and uploads. Change `key` to play it again.
 */
function SuccessCheck({ size = 72, color = "oklch(0.65 0.17 150)", label = "Success", sparks = true, className }: { size?: number; color?: string; label?: string; sparks?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const t = (d: number, dur = 0.4) => (reduce ? { duration: 0 } : { duration: dur, delay: d, ease: [0.65, 0, 0.35, 1] as const });
  return (
    <span data-slot="success-check" role="img" aria-label={label} className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      {sparks && !reduce && Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <motion.span key={i} aria-hidden="true" className="absolute size-1.5 rounded-full" style={{ background: color }} initial={{ x: 0, y: 0, scale: 0, opacity: 1 }} animate={{ x: Math.cos(a) * size * 0.72, y: Math.sin(a) * size * 0.72, scale: [0, 1.2, 0], opacity: [1, 1, 0] }} transition={{ duration: 0.6, delay: 0.75, ease: "easeOut" }} />;
      })}
      <svg viewBox="0 0 52 52" width={size} height={size} aria-hidden="true">
        <motion.circle cx="26" cy="26" r="24" fill="none" stroke={color} strokeWidth="3" initial={{ pathLength: 0, rotate: -90 }} animate={{ pathLength: 1 }} transition={t(0, 0.5)} style={{ originX: "26px", originY: "26px", rotate: -90 }} />
        <motion.circle cx="26" cy="26" r="24" fill={color} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.5, visualDuration: 0.35, delay: 0.45 }} style={{ originX: "26px", originY: "26px" }} />
        <motion.path d="M15 27 l7 7 l15 -16" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={t(0.65, 0.35)} />
      </svg>
    </span>
  );
}

export { SuccessCheck };
