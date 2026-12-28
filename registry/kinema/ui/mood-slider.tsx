"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LABELS = ["Awful", "Bad", "Okay", "Good", "Great"];
const HUES = [25, 55, 85, 140, 155];

/**
 * A feedback slider with a face that changes as you drag: the mouth curves
 * from frown to grin, eyes squint, and the colour warms. Snaps to five steps.
 */
function MoodSlider({ value: valueProp, defaultValue = 2, onValueChange, label = "How was it?", className }: { value?: number; defaultValue?: number; onValueChange?: (v: number) => void; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const mv = useMotionValue(value);
  const track = React.useRef<HTMLDivElement>(null);
  const set = (v: number) => { v = Math.max(0, Math.min(4, Math.round(v))); if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  React.useEffect(() => {
    if (!track.current?.dataset.dragging) {
      const c = animate(mv, value, reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.35, bounce: 0.3 });
      return () => { c.stop(); };
    }
  }, [value, mv, reduce]);

  const mouth = useTransform(mv, (v) => {
    const curve = (v - 2) * 7;
    return `M 30 66 Q 50 ${66 + curve} 70 66`;
  });
  const eyeRy = useTransform(mv, [0, 2, 4], [6, 6, 3]);
  const brow = useTransform(mv, [0, 2, 4], [8, 0, -2]);
  const bg = useTransform(mv, [0, 1, 2, 3, 4], HUES.map((h) => `oklch(0.85 0.14 ${h})`));
  const browR = useTransform(brow, (b) => -b);
  const pct = useTransform(mv, (v) => `${(v / 4) * 100}%`);

  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    return ((x - r.left) / r.width) * 4;
  };
  const down = (e: React.PointerEvent) => {
    const el = track.current!;
    el.setPointerCapture(e.pointerId);
    el.dataset.dragging = "1";
    mv.set(Math.max(0, Math.min(4, fromX(e.clientX))));
  };
  const move = (e: React.PointerEvent) => { if (track.current?.dataset.dragging) mv.set(Math.max(0, Math.min(4, fromX(e.clientX)))); };
  const up = () => { const el = track.current!; delete el.dataset.dragging; const v = Math.round(mv.get()); set(v); animate(mv, v, { type: "spring", visualDuration: 0.3, bounce: 0.3 }); };

  return (
    <div data-slot="mood-slider" className={cn("grid w-full max-w-xs justify-items-center gap-4", className)}>
      <p className="text-sm font-medium">{label}</p>
      <motion.svg viewBox="0 0 100 100" className="size-28 rounded-full" style={{ background: bg }} aria-hidden="true">
        <motion.ellipse cx="36" cy="42" rx="5" style={{ ry: eyeRy }} fill="#1a1a1a" />
        <motion.ellipse cx="64" cy="42" rx="5" style={{ ry: eyeRy }} fill="#1a1a1a" />
        <motion.path d="M 28 30 L 42 30" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" style={{ rotate: brow, originX: "35px", originY: "30px" }} />
        <motion.path d="M 58 30 L 72 30" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" style={{ rotate: browR, originX: "65px", originY: "30px" }} />
        <motion.path d={mouth} stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" fill="none" />
      </motion.svg>
      <p className="h-5 text-sm font-semibold" aria-hidden="true">{LABELS[value]}</p>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={value}
        aria-valuetext={LABELS[value]}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set(value + 1); }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set(value - 1); }
        }}
        className="relative h-8 w-full cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="absolute inset-x-3 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,oklch(0.75_0.16_25),oklch(0.85_0.15_85),oklch(0.75_0.16_150))]" />
        <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">{LABELS.map((l) => <span key={l} className="size-1 rounded-full bg-background/80" />)}</div>
        <div className="absolute inset-x-3 inset-y-0">
          <motion.span className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground shadow" style={{ left: pct }} />
        </div>
      </div>
    </div>
  );
}

export { MoodSlider };
