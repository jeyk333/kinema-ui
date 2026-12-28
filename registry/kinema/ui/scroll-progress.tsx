"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Reading progress for long pages: a thin bar at the top that fills as you
 * scroll, and a back-to-top button whose ring fills too. Pass a container ref
 * to track a scrolling element instead of the page.
 */
function ScrollProgress({ container, bar = true, button = true, className }: { container?: React.RefObject<HTMLElement | null>; bar?: boolean; button?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll(container ? { container } : undefined);
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [p, setP] = React.useState(0);
  useMotionValueEvent(scrollYProgress, "change", setP);
  const toTop = () => (container?.current ?? window).scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  const pos = container ? "absolute" : "fixed";

  return (
    <div data-slot="scroll-progress" className={className}>
      {bar && <motion.div aria-hidden="true" className={cn(pos, "inset-x-0 top-0 z-50 h-1 origin-left bg-primary")} style={{ scaleX: reduce ? scrollYProgress : smooth }} />}
      {button && (
        <AnimatePresence>
          {p > 0.08 && (
            <motion.button
              type="button"
              aria-label={`Back to top, ${Math.round(p * 100)}% read`}
              onClick={toTop}
              initial={reduce ? false : { opacity: 0, scale: 0.6, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: 10 }}
              whileHover={reduce ? undefined : { y: -3 }}
              transition={{ type: "spring", visualDuration: 0.3, bounce: 0.35 }}
              className={cn(pos, "bottom-5 right-5 z-50 grid size-12 place-items-center rounded-full bg-background shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring")}
            >
              <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r="22" fill="none" stroke="var(--border)" strokeWidth="3" />
                <motion.circle cx="24" cy="24" r="22" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: reduce ? scrollYProgress : smooth }} />
              </svg>
              <ArrowUp className="size-4" />
            </motion.button>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

export { ScrollProgress };
