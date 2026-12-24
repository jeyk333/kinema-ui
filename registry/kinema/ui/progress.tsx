"use client";

import * as React from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

/** Linear progress. Leave `value` undefined for an indeterminate bar. */
export function Progress({
  value,
  max = 100,
  size = "default",
  className,
  "aria-label": ariaLabel = "Progress",
}: {
  value?: number;
  max?: number;
  size?: "sm" | "default" | "lg";
  className?: string;
  "aria-label"?: string;
}) {
  const spring = useSprings();
  const pct = value === undefined ? undefined : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative w-full overflow-hidden rounded-full bg-muted", size === "sm" ? "h-1" : size === "lg" ? "h-3" : "h-2", className)}
    >
      {pct === undefined ? (
        <span className="absolute inset-y-0 left-0 w-2/5 animate-[kinema-indeterminate_1.4s_ease-in-out_infinite] rounded-full bg-primary" />
      ) : (
        <motion.span
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={spring.gentle}
        />
      )}
    </div>
  );
}

/** Circular progress with an optional label in the middle. */
export function ProgressRing({
  value,
  max = 100,
  size = 56,
  stroke = 5,
  showValue = true,
  className,
  "aria-label": ariaLabel = "Progress",
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  showValue?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const spring = useSprings();
  const pct = Math.min(1, Math.max(0, value / max));
  const r = (size - stroke) / 2;
  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-primary"
          initial={false}
          animate={{ pathLength: pct }}
          transition={spring.gentle}
        />
      </svg>
      {showValue && <span className="absolute text-xs font-semibold tabular-nums">{Math.round(pct * 100)}%</span>}
    </div>
  );
}
