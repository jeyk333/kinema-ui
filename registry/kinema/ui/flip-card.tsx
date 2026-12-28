"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform, animate } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A card with two sides that you can flip by clicking, pressing Enter, or
 * actually dragging it over. Let go halfway and it decides which way to land,
 * with a little wobble. Reduce Motion swaps sides with a fade.
 */
function FlipCard({ front, back, flipped: flippedProp, defaultFlipped = false, onFlippedChange, width = 280, height = 360, className }: { front: React.ReactNode; back: React.ReactNode; flipped?: boolean; defaultFlipped?: boolean; onFlippedChange?: (f: boolean) => void; width?: number; height?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultFlipped);
  const flipped = flippedProp ?? inner;
  const rot = useMotionValue(flipped ? 180 : 0);
  const spring = useSpring(rot, { stiffness: 220, damping: 18 });
  const tilt = useTransform(spring, (r) => Math.sin((r * Math.PI) / 180) * 6);
  const set = (f: boolean) => {
    if (flippedProp === undefined) setInner(f);
    onFlippedChange?.(f);
  };
  React.useEffect(() => {
    if (reduce) rot.jump(flipped ? 180 : 0);
    else animate(rot, flipped ? 180 : 0, { duration: 0 });
  }, [flipped, reduce, rot]);
  const start = React.useRef<{ x: number; r: number; moved: boolean } | null>(null);
  const face = "absolute inset-0 overflow-hidden rounded-2xl border bg-card shadow-[0_20px_40px_-24px_rgb(0_0_0/0.5)] [backface-visibility:hidden]";
  return (
    <div data-slot="flip-card" className={cn("[perspective:1100px]", className)} style={{ width, maxWidth: "100%", height }}>
      <motion.div
        role="group"
        tabIndex={0}
        aria-roledescription="flip card"
        aria-label={flipped ? "Back side showing. Press Enter to flip" : "Front side showing. Press Enter to flip"}
        onKeyDown={(e) => e.target === e.currentTarget && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), set(!flipped))}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, r: rot.get(), moved: false }; }}
        onPointerMove={(e) => {
          const s = start.current;
          if (!s || reduce) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 4) s.moved = true;
          rot.set(s.r + dx * 0.6);
        }}
        onPointerUp={() => {
          const s = start.current;
          start.current = null;
          if (!s) return;
          if (!s.moved) return set(!flipped);
          const r = rot.get();
          const target = Math.round(r / 180) * 180;
          rot.set(target);
          set(Math.abs(target / 180) % 2 === 1);
        }}
        className="relative size-full cursor-grab touch-pan-y rounded-2xl outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/40 active:cursor-grabbing"
        style={reduce ? undefined : { rotateY: spring, rotateZ: tilt, transformStyle: "preserve-3d" }}
      >
        <div className={face} style={reduce ? { opacity: flipped ? 0 : 1, transition: "opacity .25s" } : undefined} aria-hidden={flipped} inert={flipped || undefined}>{front}</div>
        <div className={face} style={reduce ? { opacity: flipped ? 1 : 0, transition: "opacity .25s" } : { transform: "rotateY(180deg)" }} aria-hidden={!flipped} inert={!flipped || undefined}>{back}</div>
      </motion.div>
    </div>
  );
}

export { FlipCard };
