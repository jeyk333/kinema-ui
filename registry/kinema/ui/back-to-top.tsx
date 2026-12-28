"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A back-to-top button that appears after you scroll, with a ring that fills
 * as you read. The arrow nudges up on hover; click glides to the top.
 */
function BackToTop({ container, threshold = 0.15, position = "fixed", className }: { container?: React.RefObject<HTMLElement | null>; /** Scroll fraction before it appears. */ threshold?: number; position?: "fixed" | "absolute" | "sticky"; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const ring = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [show, setShow] = React.useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => setShow(v > threshold));
  const top = () => { const el = container?.current; (el ?? window).scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); };
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          data-slot="back-to-top"
          aria-label="Back to top"
          onClick={top}
          initial={reduce ? false : { opacity: 0, scale: 0.6, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 16 }}
          whileHover="hover"
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", visualDuration: 0.3, bounce: 0.35 }}
          className={cn(position === "sticky" ? "sticky bottom-4 ml-auto" : `${position} bottom-4 right-4`, "z-40 grid size-12 place-items-center rounded-full border bg-background shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
        >
          <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" strokeWidth="2.5" className="stroke-border" />
            <motion.circle cx="24" cy="24" r="22" fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-primary" style={{ pathLength: ring }} />
          </svg>
          <motion.span variants={{ hover: reduce ? {} : { y: [0, -4, 0], transition: { duration: 0.6, repeat: Infinity } } }}><ArrowUp className="size-5" /></motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export { BackToTop };
