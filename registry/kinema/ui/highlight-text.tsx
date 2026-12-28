"use client";

import * as React from "react";
import { motion, useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Text that gets marked up when it scrolls into view, like someone running a
 * highlighter, underline, circle or box over it. Hand-drawn feel, sized to
 * the words, and it wraps across lines for the marker style.
 */
function HighlightText({ children, variant = "marker", color = "oklch(0.88 0.16 95 / 0.8)", delay = 0, className }: { children: React.ReactNode; variant?: "marker" | "underline" | "circle" | "box"; color?: string; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  const t = { duration: reduce ? 0 : 0.7, delay: reduce ? 0 : delay, ease: [0.65, 0, 0.35, 1] as const };

  if (variant === "marker")
    return (
      <span ref={ref} data-slot="highlight-text" className={cn("relative isolate", className)}>
        <motion.span aria-hidden="true" className="absolute inset-x-[-0.1em] bottom-[0.05em] top-[0.35em] -z-10 origin-left rounded-[0.2em]" style={{ background: color, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }} initial={{ scaleX: reduce ? 1 : 0 }} animate={{ scaleX: seen ? 1 : 0 }} transition={t} />
        <span className="relative">{children}</span>
      </span>
    );
  const stroke = color.replace(/\/\s*[\d.]+\)/, ")");
  return (
    <span ref={ref} data-slot="highlight-text" className={cn("relative inline-block", className)}>
      {children}
      <svg aria-hidden="true" className="pointer-events-none absolute overflow-visible" style={variant === "underline" ? { left: 0, right: 0, bottom: "-0.25em", width: "100%", height: "0.4em" } : { inset: "-0.3em -0.4em", width: "calc(100% + 0.8em)", height: "calc(100% + 0.6em)" }} viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.path
          d={variant === "underline" ? "M2 60 Q 30 20, 55 55 T 98 40" : variant === "circle" ? "M50 4 C 85 4, 98 30, 96 52 C 94 82, 60 96, 40 95 C 12 93, 2 70, 4 46 C 6 22, 28 6, 58 8" : "M3 6 L 97 4 L 96 95 L 4 96 Z"}
          fill="none"
          stroke={stroke}
          strokeWidth={variant === "underline" ? 10 : 3}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: variant === "underline" ? 4 : 2.5 }}
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: seen ? 1 : 0 }}
          transition={t}
        />
      </svg>
    </span>
  );
}

export { HighlightText };
