"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A swipeable carousel that feels native. Drag or fling and it snaps to the
 * nearest slide; neighbours scale down and dim; the dots stretch into a pill
 * for the current slide. Autoplay pauses on hover, focus and Reduce Motion.
 */
function Carousel({ slides, autoplay = 0, className }: { slides: React.ReactNode[]; /** ms between slides; 0 is off. */ autoplay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(600);
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const x = useMotionValue(0);
  const SLIDE = 0.82;
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const step = w * SLIDE + 12;
  const go = React.useCallback((n: number) => {
    const k = Math.max(0, Math.min(slides.length - 1, n));
    setI(k);
    animate(x, -k * step, reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.45, bounce: 0.12 });
  }, [slides.length, step, x, reduce]);
  React.useEffect(() => { x.set(-i * step); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (!autoplay || paused || reduce) return;
    const t = setTimeout(() => go(i + 1 >= slides.length ? 0 : i + 1), autoplay);
    return () => clearTimeout(t);
  }, [autoplay, paused, reduce, i, go, slides.length]);
  return (
    <div data-slot="carousel" role="region" aria-roledescription="carousel" aria-label="Slides" className={cn("w-full", className)} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); else if (e.key === "ArrowLeft") go(i - 1); }}>
      <div ref={ref} className="overflow-hidden" style={{ paddingLeft: w * (1 - SLIDE) / 2 }}>
        <motion.div
          className="flex cursor-grab touch-pan-y gap-3 active:cursor-grabbing"
          style={{ x }}
          drag="x"
          dragConstraints={{ left: -(slides.length - 1) * step, right: 0 }}
          dragElastic={0.12}
          onDragEnd={(_, info) => go(Math.round((-x.get() - info.velocity.x * 0.25) / step))}
        >
          {slides.map((s, k) => (
            <Slide key={k} k={k} x={x} step={step} width={w * SLIDE} active={k === i} total={slides.length}>{s}</Slide>
          ))}
        </motion.div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" aria-label="Previous slide" disabled={i === 0} onClick={() => go(i - 1)} className="grid size-8 place-items-center rounded-full border outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40">‹</button>
        <div className="flex gap-1.5" role="tablist" aria-label="Choose slide">
          {slides.map((_, k) => (
            <motion.button key={k} role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} onClick={() => go(k)} className="h-2 rounded-full bg-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50" animate={{ width: k === i ? 22 : 8, opacity: k === i ? 1 : 0.25 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }} />
          ))}
        </div>
        <button type="button" aria-label="Next slide" disabled={i === slides.length - 1} onClick={() => go(i + 1)} className="grid size-8 place-items-center rounded-full border outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-40">›</button>
      </div>
      <span className="sr-only" aria-live="polite">Slide {i + 1} of {slides.length}</span>
    </div>
  );
}

function Slide({ k, x, step, width, active, total, children }: { k: number; x: MotionValue<number>; step: number; width: number; active: boolean; total: number; children: React.ReactNode }) {
  const d = useTransform(x, (v) => Math.min(1, Math.abs(v + k * step) / step));
  const scale = useTransform(d, [0, 1], [1, 0.9]);
  const opacity = useTransform(d, [0, 1], [1, 0.5]);
  return (
    <motion.div role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${total}`} aria-hidden={!active} className="shrink-0 overflow-hidden rounded-2xl" style={{ width, scale, opacity }}>
      {children}
    </motion.div>
  );
}

export { Carousel };
