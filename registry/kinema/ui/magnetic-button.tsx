"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A button that leans toward your cursor before you reach it, with a soft
 * spotlight that tracks the pointer across its surface. The label moves a
 * little less than the button, which gives it depth. Lets go on a spring.
 */
const MagneticButton = React.forwardRef<
  HTMLButtonElement,
  Omit<React.ComponentProps<"button">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> & {
    /** How far it follows the pointer, 0 to 1. */
    strength?: number;
    /** Extra px around the button where the pull starts. */
    reach?: number;
    spotlight?: boolean;
    variant?: "default" | "outline";
  }
>(function MagneticButton({ strength = 0.35, reach = 40, spotlight = true, variant = "default", className, children, ...props }, forwardedRef) {
  const reduce = useReducedMotion();
  const zoneRef = React.useRef<HTMLSpanElement>(null);
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.6 });
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.6 });
  const lx = useSpring(0, { stiffness: 260, damping: 20, mass: 0.6 });
  const ly = useSpring(0, { stiffness: 260, damping: 20, mass: 0.6 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(120px circle at ${mx}% ${my}%, color-mix(in oklch, white 28%, transparent), transparent 70%)`;
  const [hot, setHot] = React.useState(false);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = zoneRef.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
    lx.set(dx * strength * 0.45);
    ly.set(dy * strength * 0.45);
    const inner = r.width - reach * 2;
    const innerH = r.height - reach * 2;
    mx.set(((e.clientX - r.left - reach) / inner) * 100);
    my.set(((e.clientY - r.top - reach) / innerH) * 100);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
    lx.set(0);
    ly.set(0);
    setHot(false);
  };

  return (
    // The invisible zone is bigger than the button, so the pull starts before you touch it.
    <span ref={zoneRef} data-slot="magnetic-button-zone" className="inline-block" style={{ padding: reach, margin: -reach }} onPointerMove={onMove} onPointerEnter={() => setHot(true)} onPointerLeave={reset}>
      <motion.button
        ref={forwardedRef}
        data-slot="magnetic-button"
        style={{ x, y }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "relative inline-flex h-11 items-center justify-center overflow-hidden rounded-full px-6 text-sm font-medium outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
          variant === "default" ? "bg-primary text-primary-foreground shadow-[0_10px_24px_-12px_rgb(0_0_0/0.5)]" : "border bg-background text-foreground",
          className
        )}
        {...props}
      >
        {spotlight && (
          <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 transition-opacity duration-300" style={{ backgroundImage: glow, opacity: hot ? (variant === "default" ? 1 : 0.6) : 0 }} />
        )}
        <motion.span className="relative inline-flex items-center gap-2" style={{ x: lx, y: ly }}>
          {children}
        </motion.span>
      </motion.button>
    </span>
  );
});

export { MagneticButton };
