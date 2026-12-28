"use client";

import * as React from "react";
import { motion, useAnimationFrame, useMotionValue, useSpring } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Text set around a circle that slowly turns, like a badge on a landing page.
 * Hovering speeds it up, dragging spins it by hand with momentum, and the
 * centre can hold anything: an icon, a logo or a button.
 */
function CircularText({ text, size = 160, speed = 12, children, className }: { text: string; size?: number; /** Seconds per turn. */ speed?: number; children?: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId().replace(/:/g, "");
  const rot = useMotionValue(0);
  const boost = useSpring(1, { stiffness: 120, damping: 20 });
  const drag = React.useRef<{ a: number; r: number; v: number; t: number } | null>(null);
  const vel = React.useRef(0);
  const ref = React.useRef<HTMLDivElement>(null);

  useAnimationFrame((_, dt) => {
    if (reduce || drag.current) return;
    vel.current *= 0.95;
    rot.set(rot.get() + (360 / (speed * 1000)) * dt * boost.get() + vel.current * dt);
  });
  const angle = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const r = size / 2 - 12;
  const full = (text.trim() + " · ").repeat(Math.max(1, Math.round((2 * Math.PI * r) / (text.length * 8.5 + 20))));

  return (
    <div
      ref={ref}
      data-slot="circular-text"
      className={cn("relative grid shrink-0 cursor-grab touch-none select-none place-items-center active:cursor-grabbing", className)}
      style={{ width: size, height: size }}
      onPointerEnter={() => boost.set(3)}
      onPointerLeave={() => boost.set(1)}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { a: angle(e), r: rot.get(), v: 0, t: performance.now() }; }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        let delta = angle(e) - d.a;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        const now = performance.now();
        d.v = delta / Math.max(1, now - d.t);
        d.t = now;
        d.a = angle(e);
        d.r += delta;
        rot.set(d.r);
      }}
      onPointerUp={() => { if (drag.current) vel.current = Math.max(-1.5, Math.min(1.5, drag.current.v)); drag.current = null; }}
    >
      <motion.svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 size-full" style={{ rotate: rot }} aria-hidden="true">
        <defs><path id={id} d={`M ${size / 2},${size / 2} m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`} /></defs>
        <text className="fill-current text-[13px] font-medium uppercase tracking-[0.25em]">
          <textPath href={`#${id}`} textLength={2 * Math.PI * r - 4} lengthAdjust="spacing">{full}</textPath>
        </text>
      </motion.svg>
      <span className="sr-only">{text}</span>
      <div className="relative">{children}</div>
    </div>
  );
}

export { CircularText };
