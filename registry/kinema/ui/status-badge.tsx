"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TONES = {
  online: { dot: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10", pulse: true },
  busy: { dot: "bg-red-500", text: "text-red-700 dark:text-red-400", bg: "bg-red-500/10", pulse: false },
  away: { dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-400", bg: "bg-amber-500/10", pulse: false },
  offline: { dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-muted", pulse: false },
  building: { dot: "bg-blue-500", text: "text-blue-700 dark:text-blue-400", bg: "bg-blue-500/10", pulse: true },
} as const;
export type Status = keyof typeof TONES;

/**
 * A status pill with a live dot. Online and building pulse; when the status
 * changes the label rolls and the colours cross-fade, so a deploy going from
 * Building to Online reads as an event.
 */
function StatusBadge({ status, label, className }: { status: Status; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const t = TONES[status];
  const text = label ?? status[0].toUpperCase() + status.slice(1);
  return (
    <motion.span data-slot="status-badge" layout role="status" className={cn("inline-flex h-7 items-center gap-2 overflow-hidden rounded-full px-3 text-xs font-medium transition-colors duration-300", t.bg, t.text, className)} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.2 }}>
      <span className="relative flex size-2">
        {t.pulse && !reduce && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", t.dot)} />}
        <span className={cn("relative size-2 rounded-full transition-colors duration-300", t.dot)} />
      </span>
      <span className="relative inline-flex">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={text} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }}>{text}</motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  );
}

export { StatusBadge };
