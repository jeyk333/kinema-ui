"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STARS = [[12, 6, 1.2], [22, 14, 0.8], [8, 18, 0.9], [30, 7, 1], [18, 22, 0.7]];
const CLOUDS = [[34, 16, 7], [41, 19, 6], [28, 21, 5]];

/**
 * A theme switch that is a tiny sky. The sun rolls across and becomes a moon
 * with craters, clouds drift off and stars twinkle in. Drag it or click it.
 */
function DayNightToggle({ checked: checkedProp, defaultChecked = false, onCheckedChange, label = "Dark mode", size = 1, className }: { checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (dark: boolean) => void; label?: string; size?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultChecked);
  const dark = checkedProp ?? inner;
  const set = (v: boolean) => { if (checkedProp === undefined) setInner(v); onCheckedChange?.(v); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.55, bounce: 0.3 };
  const fade = reduce ? { duration: 0 } : { duration: 0.4 };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      data-slot="day-night-toggle"
      onClick={() => set(!dark)}
      className={cn("relative shrink-0 overflow-hidden rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className)}
      style={{ width: 64 * size, height: 32 * size }}
    >
      <motion.span className="absolute inset-0" animate={{ background: dark ? "linear-gradient(180deg,#0b1430,#1d2b5a)" : "linear-gradient(180deg,#5fb4ff,#a7dcff)" }} transition={fade} />
      <svg viewBox="0 0 64 32" className="absolute inset-0 size-full" aria-hidden="true">
        {STARS.map(([x, y, r], i) => (
          <motion.circle key={i} cx={x} cy={y} r={r} fill="white" animate={{ opacity: dark ? [0.4, 1, 0.4] : 0, scale: dark ? 1 : 0 }} transition={dark && !reduce ? { opacity: { duration: 1.6 + i * 0.3, repeat: Infinity }, scale: spring } : fade} />
        ))}
        <motion.g animate={{ x: dark ? 30 : 0, opacity: dark ? 0 : 1 }} transition={spring}>
          {CLOUDS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={0.95} />)}
        </motion.g>
      </svg>
      <motion.span
        className="absolute top-1 grid place-items-center rounded-full"
        style={{ width: 24 * size, height: 24 * size, left: 4 * size }}
        animate={{ x: dark ? 32 * size : 0, rotate: dark ? 200 : 0, background: dark ? "#e8ecf6" : "#ffd23f", boxShadow: dark ? "0 0 10px rgba(220,230,255,0.5)" : "0 0 14px rgba(255,200,40,0.8)" }}
        transition={spring}
      >
        <motion.svg viewBox="0 0 24 24" className="size-full" animate={{ opacity: dark ? 1 : 0 }} transition={fade} aria-hidden="true">
          <circle cx="8" cy="9" r="2.6" fill="#c3cbe0" />
          <circle cx="15" cy="15" r="3.2" fill="#c3cbe0" />
          <circle cx="15.5" cy="6.5" r="1.4" fill="#c3cbe0" />
        </motion.svg>
      </motion.span>
    </button>
  );
}

export { DayNightToggle };
