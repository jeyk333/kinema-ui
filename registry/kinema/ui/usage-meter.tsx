"use client";

import * as React from "react";
import { animate, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * How much of a plan's allowance is left: messages, credits or tokens. The
 * ring winds up to the current figure, the number counts with it, and the
 * colour shifts to amber near the limit and red once it's used up.
 */
function UsageMeter({
  used,
  limit,
  unit = "messages",
  resetLabel,
  warnAt = 0.8,
  action,
  className,
}: {
  used: number;
  limit: number;
  unit?: string;
  /** When the allowance resets, for example "Resets in 3 days". */
  resetLabel?: string;
  /** Share of the limit where the ring turns amber. */
  warnAt?: number;
  /** A button or link shown once the limit is reached. */
  action?: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const share = Math.min(1, Math.max(0, used / limit));
  const out = used >= limit;
  const near = !out && share >= warnAt;
  const tone = out ? "text-destructive" : near ? "text-warning" : "text-primary";
  const num = React.useRef<HTMLSpanElement>(null);
  const prev = React.useRef(0);
  const fmt = React.useMemo(() => new Intl.NumberFormat("en-US"), []);

  React.useEffect(() => {
    const el = num.current;
    if (!el) return;
    if (reduce) {
      el.textContent = fmt.format(used);
      prev.current = used;
      return;
    }
    const controls = animate(prev.current, used, {
      type: "spring",
      visualDuration: 0.9,
      bounce: 0,
      onUpdate: (v) => {
        el.textContent = fmt.format(Math.round(v));
      },
    });
    prev.current = used;
    return () => controls.stop();
  }, [used, reduce, fmt]);

  const R = 42;
  const C = 2 * Math.PI * R;
  return (
    <div data-slot="usage-meter" className={cn("flex w-full max-w-xs items-center gap-4 rounded-xl border bg-card p-4", className)}>
      <div className="relative size-24 shrink-0" role="meter" aria-label={`${unit} used`} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(used, limit)} aria-valuetext={`${used} of ${limit} ${unit}`}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={R} fill="none" strokeWidth="9" className="stroke-muted" />
          <motion.circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            stroke="currentColor"
            className={cn("transition-colors duration-500", tone)}
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - share) }}
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.9, bounce: 0.15 }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-sm font-semibold tabular-nums">{Math.round(share * 100)}%</span>
      </div>
      <div className="grid min-w-0 gap-0.5">
        <p className="text-sm">
          <span ref={num} className="text-xl font-semibold tabular-nums">{fmt.format(used)}</span>
          <span className="text-muted-foreground"> of {fmt.format(limit)}</span>
        </p>
        <p className="text-sm text-muted-foreground">{unit} used</p>
        <p className={cn("pt-1 text-xs", out ? "font-medium text-destructive" : near ? "font-medium text-warning" : "text-muted-foreground")} aria-live="polite">
          {out ? "You've reached the limit." : near ? `${fmt.format(limit - used)} left.` : null} {resetLabel}
        </p>
        {out && action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}

export { UsageMeter };
