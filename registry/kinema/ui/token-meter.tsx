"use client";

import * as React from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Segment = { id: string; label: string; tokens: number; tone?: "primary" | "chart-1" | "chart-2" | "chart-3" | "success" | "warning" };

const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const TONES: Record<NonNullable<Segment["tone"]>, string> = {
  primary: "bg-primary",
  "chart-1": "bg-[oklch(0.62_0.17_265)]",
  "chart-2": "bg-[oklch(0.7_0.15_165)]",
  "chart-3": "bg-[oklch(0.75_0.14_70)]",
  success: "bg-success",
  warning: "bg-warning",
};
const ORDER: NonNullable<Segment["tone"]>[] = ["chart-1", "chart-2", "chart-3", "primary"];

/**
 * How full the model's context window is, split into what's using it: system
 * prompt, conversation, tool results and so on. Segments grow on springs as
 * tokens arrive, the total counts up, and it warns as you near the limit.
 */
function TokenMeter({
  segments,
  limit,
  warnAt = 0.8,
  label = "Context",
  className,
}: {
  segments: Segment[];
  /** Context window size in tokens. */
  limit: number;
  /** Fraction where the meter turns amber. Red when full. */
  warnAt?: number;
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const used = segments.reduce((s, x) => s + x.tokens, 0);
  const frac = Math.min(1, used / limit);
  const state = frac >= 1 ? "full" : frac >= warnAt ? "warn" : "ok";
  const [hover, setHover] = React.useState<string | null>(null);

  const total = useSpring(used, reduce ? { duration: 0 } : { stiffness: 120, damping: 22 });
  React.useEffect(() => total.set(used), [used, total]);
  const shown = useTransform(total, (v) => compact(v));
  const [text, setText] = React.useState(compact(used));
  React.useEffect(() => shown.on("change", setText), [shown]);

  const focus = segments.find((s) => s.id === hover);

  return (
    <div data-slot="token-meter" data-state={state} className={cn("grid w-full gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground tabular-nums">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={focus?.id ?? "total"} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.15 }} className="inline-block">
              {focus ? (
                <>
                  <span className="text-foreground">{focus.label}</span> · {compact(focus.tokens)} ({Math.round((focus.tokens / limit) * 100)}%)
                </>
              ) : (
                <>
                  <span className={cn("font-medium", state === "warn" && "text-warning", state === "full" && "text-destructive", state === "ok" && "text-foreground")}>{text}</span> / {compact(limit)}
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${label} used`}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={used}
        aria-valuetext={`${compact(used)} of ${compact(limit)} tokens, ${Math.round(frac * 100)} percent`}
        className={cn("relative flex h-2.5 w-full gap-px overflow-hidden rounded-full bg-muted", state === "full" && "ring-2 ring-destructive/30")}
      >
        {segments.map((s, i) => (
          <motion.div
            key={s.id}
            data-slot="token-meter-segment"
            className={cn("h-full first:rounded-l-full", TONES[s.tone ?? ORDER[i % ORDER.length]], hover && hover !== s.id && "opacity-35", "transition-opacity duration-200")}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${(Math.min(s.tokens, limit) / limit) * 100}%` }}
            transition={{ type: "spring", visualDuration: 0.5, bounce: 0.1 }}
            onPointerEnter={() => setHover(s.id)}
            onPointerLeave={() => setHover(null)}
          />
        ))}
        {warnAt < 1 && <span aria-hidden="true" className="absolute inset-y-0 w-px bg-foreground/30" style={{ left: `${warnAt * 100}%` }} />}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {segments.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className={cn("inline-flex items-center gap-1.5 rounded outline-none focus-visible:ring-2 focus-visible:ring-ring/40", hover === s.id && "text-foreground")}
              onPointerEnter={() => setHover(s.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(s.id)}
              onBlur={() => setHover(null)}
            >
              <span className={cn("size-2 rounded-full", TONES[s.tone ?? ORDER[i % ORDER.length]])} />
              {s.label}
              <span className="tabular-nums">{compact(s.tokens)}</span>
            </button>
          </li>
        ))}
        <li className="ml-auto tabular-nums">{compact(Math.max(0, limit - used))} left</li>
      </ul>
    </div>
  );
}

export { TokenMeter };
export type { Segment as TokenSegment };
