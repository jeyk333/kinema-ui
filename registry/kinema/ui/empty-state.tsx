"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ART = {
  inbox: (
    <>
      <rect x="20" y="40" width="80" height="50" rx="8" className="fill-muted stroke-border" strokeWidth="2" />
      <path d="M20 66h24l6 10h20l6-10h24" className="stroke-border" strokeWidth="2" fill="none" />
    </>
  ),
  search: (
    <>
      <circle cx="54" cy="56" r="22" className="fill-muted stroke-border" strokeWidth="3" />
      <path d="M70 72l18 18" className="stroke-border" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  files: (
    <>
      <rect x="34" y="30" width="50" height="62" rx="6" className="fill-muted stroke-border" strokeWidth="2" transform="rotate(-8 59 61)" />
      <rect x="40" y="28" width="50" height="62" rx="6" className="fill-card stroke-border" strokeWidth="2" />
      <path d="M50 46h30M50 56h30M50 66h18" className="stroke-border" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
} as const;

/**
 * A friendly empty state: a small illustration that floats and gets a
 * sparkle, a clear title, one line of help and up to two actions. Use it for
 * empty lists, no search results and first-run screens.
 */
function EmptyState({ art = "inbox", title, description, actions, className }: { art?: keyof typeof ART; title: string; description?: string; actions?: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div data-slot="empty-state" className={cn("grid justify-items-center gap-3 px-6 py-12 text-center", className)}>
      <motion.svg viewBox="0 0 120 110" className="h-28 w-32" aria-hidden="true" animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
        <ellipse cx="60" cy="102" rx="34" ry="4" className="fill-foreground/5" />
        {ART[art]}
        {[[96, 30, 0], [24, 26, 0.6], [100, 64, 1.2]].map(([x, y, d], i) => (
          <motion.path key={i} d={`M${x} ${y - 5}v10M${x - 5} ${y}h10`} className="stroke-primary" strokeWidth="2" strokeLinecap="round" initial={{ scale: 0, opacity: 0 }} animate={reduce ? { scale: 1, opacity: 0.8 } : { scale: [0, 1, 0], opacity: [0, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: d }} style={{ originX: `${x}px`, originY: `${y}px` }} />
        ))}
      </motion.svg>
      <motion.h3 initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-lg font-semibold">{title}</motion.h3>
      {description && <motion.p initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="max-w-sm text-sm text-muted-foreground">{description}</motion.p>}
      {actions && <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-2 flex flex-wrap justify-center gap-2">{actions}</motion.div>}
    </div>
  );
}

export { EmptyState };
