"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A price or range filter that shows what's inside. The histogram behind the
 * two handles lights up for the selected range and the result count updates
 * as you drag. Each handle is a real slider for keyboards.
 */
function RangeHistogram({
  values,
  min: minProp,
  max: maxProp,
  bins = 32,
  step = 1,
  value: valueProp,
  defaultValue,
  onValueChange,
  format = (n) => n.toLocaleString("en-US"),
  unit = "results",
  className,
}: {
  /** Raw data points; the histogram is built from these. */
  values: number[];
  min?: number;
  max?: number;
  bins?: number;
  step?: number;
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (v: [number, number]) => void;
  format?: (n: number) => string;
  unit?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const min = minProp ?? Math.floor(Math.min(...values));
  const max = maxProp ?? Math.ceil(Math.max(...values));
  const [inner, setInner] = React.useState<[number, number]>(defaultValue ?? [min, max]);
  const value = valueProp ?? inner;
  const set = (v: [number, number]) => {
    if (!valueProp) setInner(v);
    onValueChange?.(v);
  };
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState<0 | 1 | null>(null);

  const counts = React.useMemo(() => {
    const c = Array(bins).fill(0);
    for (const v of values) c[Math.min(bins - 1, Math.max(0, Math.floor(((v - min) / (max - min || 1)) * bins)))]++;
    return c as number[];
  }, [values, bins, min, max]);
  const peak = Math.max(...counts, 1);
  const inside = values.filter((v) => v >= value[0] && v <= value[1]).length;
  const pct = (v: number) => ((v - min) / (max - min || 1)) * 100;
  const snap = (v: number) => Math.round(Math.max(min, Math.min(max, v)) / step) * step;

  const fromPointer = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return snap(min + ((clientX - r.left) / r.width) * (max - min));
  };
  const move = (thumb: 0 | 1, v: number) => {
    const next: [number, number] = thumb === 0 ? [Math.min(v, value[1]), value[1]] : [value[0], Math.max(v, value[0])];
    set(next);
  };

  return (
    <div data-slot="range-histogram" className={cn("w-full", className)}>
      <div className="flex h-20 items-end gap-[2px]" aria-hidden="true">
        {counts.map((c, i) => {
          const lo = min + (i / bins) * (max - min);
          const hi = min + ((i + 1) / bins) * (max - min);
          const on = hi > value[0] && lo < value[1];
          return (
            <motion.span
              key={i}
              className={cn("min-w-0 flex-1 rounded-t-[3px]", on ? "bg-foreground" : "bg-foreground/15")}
              initial={reduce ? false : { height: 0 }}
              animate={{ height: `${Math.max(4, (c / peak) * 100)}%` }}
              transition={{ type: "spring", visualDuration: 0.5, bounce: 0.25, delay: reduce ? 0 : i * 0.012 }}
              style={{ transition: "background-color .15s" }}
            />
          );
        })}
      </div>
      <div
        ref={trackRef}
        className="relative h-6 touch-none"
        onPointerDown={(e) => {
          const v = fromPointer(e.clientX);
          const t: 0 | 1 = Math.abs(v - value[0]) <= Math.abs(v - value[1]) ? 0 : 1;
          setDragging(t);
          move(t, v);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => dragging !== null && move(dragging, fromPointer(e.clientX))}
        onPointerUp={() => setDragging(null)}
      >
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground" style={{ left: `${pct(value[0])}%`, right: `${100 - pct(value[1])}%` }} />
        {([0, 1] as const).map((t) => (
          <motion.span
            key={t}
            role="slider"
            tabIndex={0}
            aria-label={t === 0 ? "Minimum" : "Maximum"}
            aria-valuemin={t === 0 ? min : value[0]}
            aria-valuemax={t === 0 ? value[1] : max}
            aria-valuenow={value[t]}
            aria-valuetext={format(value[t])}
            onKeyDown={(e) => {
              const big = (max - min) / 10;
              const m: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -big, PageUp: big };
              if (m[e.key] !== undefined) move(t, snap(value[t] + m[e.key]));
              else if (e.key === "Home") move(t, min);
              else if (e.key === "End") move(t, max);
              else return;
              e.preventDefault();
            }}
            animate={{ scale: dragging === t ? 1.2 : 1 }}
            transition={{ type: "spring", visualDuration: 0.2, bounce: 0.4 }}
            className="absolute top-1/2 -mt-2.5 -ml-2.5 size-5 cursor-grab rounded-full border-2 border-foreground bg-background shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 active:cursor-grabbing"
            style={{ left: `${pct(value[t])}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-sm">
        <span className="rounded-md border px-2 py-1 tabular-nums">{format(value[0])}</span>
        <span className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {inside.toLocaleString("en-US")} {unit}
        </span>
        <span className="rounded-md border px-2 py-1 tabular-nums">{format(value[1])}</span>
      </div>
    </div>
  );
}

export { RangeHistogram };
