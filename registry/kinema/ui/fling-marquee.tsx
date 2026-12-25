"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * An endless marquee you can grab. It drifts on its own, eases to a crawl
 * when you hover, and you can drag it either way or fling it and watch it
 * coast back to cruising speed. Great for logos, quotes and tags.
 */
function FlingMarquee({
  children,
  speed = 40,
  reverse = false,
  gap = 16,
  fade = true,
  className,
}: {
  children: React.ReactNode;
  /** px per second. */
  speed?: number;
  reverse?: boolean;
  gap?: number;
  fade?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const setRef = React.useRef<HTMLDivElement>(null);
  const state = React.useRef({ x: 0, v: 0, target: 0, hover: false, drag: null as null | { x: number; base: number; lt: number; lx: number } });
  const base = (reverse ? 1 : -1) * speed;

  React.useEffect(() => {
    if (reduce) return;
    const s = state.current;
    s.v = base;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = (setRef.current?.offsetWidth ?? 0) + gap;
      if (!s.drag) {
        const want = s.hover ? base * 0.15 : base;
        s.v += (want - s.v) * Math.min(1, dt * 2.2);
        s.x += s.v * dt;
      }
      if (w > 0) s.x = ((s.x % w) - w) % w;
      if (trackRef.current) trackRef.current.style.transform = `translate3d(${s.x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [base, gap, reduce]);

  return (
    <div
      data-slot="fling-marquee"
      className={cn("relative w-full cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing", reduce && "overflow-x-auto", className)}
      style={fade ? { maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)" } : undefined}
      onPointerEnter={() => (state.current.hover = true)}
      onPointerLeave={() => {
        state.current.hover = false;
        state.current.drag = null;
      }}
      onPointerDown={(e) => {
        if (reduce) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        state.current.drag = { x: e.clientX, base: state.current.x, lt: performance.now(), lx: e.clientX };
      }}
      onPointerMove={(e) => {
        const d = state.current.drag;
        if (!d) return;
        const now = performance.now();
        state.current.v = ((e.clientX - d.lx) / Math.max(1, now - d.lt)) * 1000;
        d.lt = now;
        d.lx = e.clientX;
        state.current.x = d.base + e.clientX - d.x;
      }}
      onPointerUp={() => {
        state.current.drag = null;
        state.current.v = Math.max(-3000, Math.min(3000, state.current.v));
      }}
    >
      <div ref={trackRef} className="flex w-max will-change-transform" style={{ gap }}>
        <div ref={setRef} className="flex shrink-0" style={{ gap }}>
          {children}
        </div>
        {!reduce &&
          [0, 1].map((k) => (
            <div key={k} aria-hidden="true" inert className="flex shrink-0" style={{ gap }}>
              {children}
            </div>
          ))}
      </div>
    </div>
  );
}

export { FlingMarquee };
