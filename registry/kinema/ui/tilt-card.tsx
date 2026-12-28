"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A card that tilts toward the pointer in 3D with a soft glare, and settles
 * back on a spring when you leave. Children can pop forward with `depth`.
 */
function TiltCard({ children, max = 12, glare = true, className }: { children: React.ReactNode; /** Max tilt in degrees. */ max?: number; glare?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0.5), y = useMotionValue(0.5);
  const sx = useSpring(x, { stiffness: 200, damping: 20 }), sy = useSpring(y, { stiffness: 200, damping: 20 });
  const rx = useTransform(sy, [0, 1], [max, -max]), ry = useTransform(sx, [0, 1], [-max, max]);
  const gx = useTransform(sx, (v) => `${v * 100}%`), gy = useTransform(sy, (v) => `${v * 100}%`);
  const bg = useTransform([gx, gy] as never, ([a, b]: string[]) => `radial-gradient(circle at ${a} ${b}, rgb(255 255 255 / 0.35), transparent 55%)`);
  return (
    <div data-slot="tilt-card" className={cn("[perspective:900px]", className)}>
      <motion.div
        className="relative size-full rounded-2xl [transform-style:preserve-3d]"
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height); }}
        onPointerLeave={() => { x.set(0.5); y.set(0.5); }}
      >
        {children}
        {glare && !reduce && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay" style={{ background: bg }} />}
      </motion.div>
    </div>
  );
}

export { TiltCard };
