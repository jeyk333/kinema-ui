"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A progress bar split into segments, like story bars or a checklist. Filled
 * segments light up one after another, the current one fills smoothly, and
 * it can auto-advance on a timer (pause on hover) for stories and tours.
 */
function SegmentedProgress({ label = "Progress", segments, value: valueProp, defaultValue = 0, onValueChange, duration = 0, labels, className }: { label?: string; segments: number; value?: number; defaultValue?: number; onValueChange?: (i: number) => void; /** ms per segment to auto-advance; 0 = off. */ duration?: number; labels?: string[]; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [paused, setPaused] = React.useState(false);
  const [tick, setTick] = React.useState(0);
  const set = React.useCallback((v: number) => { const n = Math.max(0, Math.min(segments, v)); if (valueProp === undefined) setInner(n); onValueChange?.(n); }, [segments, valueProp, onValueChange]);
  React.useEffect(() => {
    if (!duration || paused || value >= segments) return;
    const t = setTimeout(() => { set(value + 1); setTick((x) => x + 1); }, duration);
    return () => { clearTimeout(t); };
  }, [duration, paused, value, segments, set]);

  return (
    <div data-slot="segmented-progress" className={cn("grid gap-2", className)} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <span role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={segments} aria-valuenow={value} aria-valuetext={labels?.[Math.min(value, segments - 1)] ? `${value} of ${segments}: ${labels[Math.min(value, segments - 1)]}` : `${value} of ${segments}`} className="sr-only" />
      <div className="flex gap-1.5">
        {Array.from({ length: segments }, (_, i) => {
          const done = i < value;
          const current = i === value && duration > 0;
          return (
            <button key={i} type="button" aria-label={labels?.[i] ?? `Step ${i + 1}`} onClick={() => set(i + 1)} className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <motion.span
                key={current ? `run-${tick}-${paused}` : "static"}
                className="absolute inset-0 origin-left rounded-full bg-primary"
                initial={false}
                animate={{ scaleX: done ? 1 : current && !paused && !reduce ? 1 : 0 }}
                transition={current && !paused && !reduce ? { duration: duration / 1000, ease: "linear" } : reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.4, bounce: 0, delay: done ? i * 0.04 : 0 }}
              />
            </button>
          );
        })}
      </div>
      {labels && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{labels[Math.min(value, segments - 1)]}</span>
          <span className="tabular-nums">{value}/{segments}</span>
        </div>
      )}
    </div>
  );
}

export { SegmentedProgress };
