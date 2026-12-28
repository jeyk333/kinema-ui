"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A count badge for icons: it pops in, bumps and rolls its digits when the
 * count changes, shows 99+ past a cap, and can pulse for urgent items.
 */
function NotificationBadge({ count, max = 99, pulse = false, dot = false, children, label = "notifications", className }: { count: number; max?: number; pulse?: boolean; /** Show a dot instead of a number. */ dot?: boolean; children: React.ReactNode; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const prev = React.useRef(count);
  const up = count >= prev.current;
  React.useEffect(() => { prev.current = count; }, [count]);
  const text = count > max ? `${max}+` : String(count);
  return (
    <span data-slot="notification-badge" className={cn("relative inline-flex", className)}>
      {children}
      <span className="sr-only" aria-live="polite">{count} {label}</span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key="b"
            aria-hidden="true"
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", bounce: 0.55, visualDuration: 0.35 }}
            className={cn("absolute -right-1.5 -top-1.5 flex items-center justify-center rounded-full bg-red-500 font-semibold text-white ring-2 ring-background", dot ? "size-2.5" : "h-5 min-w-5 px-1 text-[11px]")}
          >
            {pulse && !reduce && <span className="absolute inset-0 animate-ping rounded-full bg-red-500/60" />}
            {!dot && (
              <motion.span key={`k${count}`} className="relative overflow-hidden tabular-nums" initial={reduce ? false : { scale: 1.5 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={text} className="block" initial={reduce ? false : { y: up ? 10 : -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: up ? -10 : 10, opacity: 0 }}>{text}</motion.span>
                </AnimatePresence>
              </motion.span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export { NotificationBadge };
