"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A slider with two thumbs for a min and max. Value bubbles grow while you
 * drag, thumbs push each other instead of crossing, and clicking the track
 * moves whichever thumb is closer.
 */
function DualRangeSlider({
  value: valueProp,
  defaultValue = [20, 80],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  minGap = 0,
  format = (n: number) => String(n),
  label = "Range",
  className,
}: {
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (v: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Smallest allowed distance between the two values. */
  minGap?: number;
  format?: (n: number) => string;
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState<[number, number]>(defaultValue);
  const value = valueProp ?? inner;
  const valRef = React.useRef(value);
  valRef.current = value;
  const track = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState<0 | 1 | null>(null);

  const snap = (n: number) => Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min));
  const set = (idx: 0 | 1, n: number) => {
    const v = [...valRef.current] as [number, number];
    n = snap(n);
    if (idx === 0) {
      v[0] = Math.min(n, max - minGap);
      if (v[1] - v[0] < minGap) v[1] = v[0] + minGap;
    } else {
      v[1] = Math.max(n, min + minGap);
      if (v[1] - v[0] < minGap) v[0] = v[1] - minGap;
    }
    if (v[0] === valRef.current[0] && v[1] === valRef.current[1]) return;
    valRef.current = v;
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };
  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    return min + ((x - r.left) / r.width) * (max - min);
  };
  const pct = (n: number) => ((n - min) / (max - min)) * 100;

  const startDrag = (idx: 0 | 1, e: React.PointerEvent) => {
    e.preventDefault();
    setActive(idx);
    (e.target as HTMLElement).focus();
    const move = (ev: PointerEvent) => set(idx, fromX(ev.clientX));
    const up = () => { setActive(null); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const onTrack = (e: React.PointerEvent) => {
    if (e.target !== e.currentTarget) return;
    const n = fromX(e.clientX);
    const idx: 0 | 1 = Math.abs(n - value[0]) <= Math.abs(n - value[1]) ? 0 : 1;
    set(idx, n);
    startDrag(idx, e);
    track.current?.querySelectorAll<HTMLElement>("[role=slider]")[idx]?.focus();
  };
  const onKey = (idx: 0 | 1) => (e: React.KeyboardEvent) => {
    const big = (max - min) / 10;
    const d = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -big, PageUp: big }[e.key];
    if (d !== undefined) { e.preventDefault(); set(idx, value[idx] + d); }
    if (e.key === "Home") { e.preventDefault(); set(idx, min); }
    if (e.key === "End") { e.preventDefault(); set(idx, max); }
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.25, bounce: 0.3 };

  return (
    <div data-slot="dual-range-slider" className={cn("w-full pt-9", className)}>
      <div ref={track} onPointerDown={onTrack} className="relative h-6 cursor-pointer touch-none">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" />
        <div className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary" style={{ left: `${pct(value[0])}%`, right: `${100 - pct(value[1])}%` }} />
        {([0, 1] as const).map((idx) => (
          <div key={idx} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${pct(value[idx])}%`, zIndex: active === idx ? 2 : 1 }}>
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-0.5 text-xs font-medium tabular-nums text-background"
              animate={{ scale: active === idx ? 1.12 : 1, y: active === idx ? -3 : 0 }}
              transition={spring}
            >
              {format(value[idx])}
            </motion.span>
            <motion.div
              role="slider"
              tabIndex={0}
              aria-label={`${label} ${idx === 0 ? "minimum" : "maximum"}`}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={value[idx]}
              aria-valuetext={format(value[idx])}
              onPointerDown={(e) => startDrag(idx, e)}
              onKeyDown={onKey(idx)}
              animate={{ scale: active === idx ? 1.2 : 1 }}
              transition={spring}
              className="size-5 cursor-grab rounded-full border-2 border-primary bg-background shadow outline-none focus-visible:ring-4 focus-visible:ring-ring/40 active:cursor-grabbing"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export { DualRangeSlider };
