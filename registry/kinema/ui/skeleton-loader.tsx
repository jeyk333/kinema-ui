"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** One shimmering placeholder block. */
function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("relative block overflow-hidden rounded-md bg-muted before:absolute before:inset-0 before:-translate-x-full before:animate-[kinema-shimmer_1.4s_infinite] before:bg-gradient-to-r before:from-transparent before:via-foreground/[0.06] before:to-transparent motion-reduce:before:hidden", className)} />;
}

/**
 * Shows a skeleton while `loading`, then cross-fades to the real content with
 * a soft blur, so the layout doesn't jump. Pass your own skeleton or use the
 * built-in shapes (`card`, `list`, `profile`).
 */
function SkeletonLoader({ loading, children, shape = "card", rows = 3, skeleton, className }: { loading: boolean; children: React.ReactNode; shape?: "card" | "list" | "profile"; rows?: number; skeleton?: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const built = shape === "list" ? (
    <div className="grid gap-3">{Array.from({ length: rows }, (_, i) => <div key={i} className="flex items-center gap-3"><Skeleton className="size-10 rounded-full" /><div className="grid flex-1 gap-2"><Skeleton className="h-3 w-1/3" /><Skeleton className="h-3 w-2/3" /></div></div>)}</div>
  ) : shape === "profile" ? (
    <div className="grid justify-items-center gap-3"><Skeleton className="size-20 rounded-full" /><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-48" /><div className="mt-2 flex gap-2"><Skeleton className="h-9 w-24 rounded-lg" /><Skeleton className="h-9 w-24 rounded-lg" /></div></div>
  ) : (
    <div className="grid gap-3"><Skeleton className="aspect-video w-full rounded-xl" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" /></div>
  );
  return (
    <div data-slot="skeleton-loader" className={cn("grid", className)} aria-busy={loading}>
      <style>{"@keyframes kinema-shimmer{to{transform:translateX(100%)}}"}</style>
      <AnimatePresence mode="popLayout" initial={false}>
        {loading ? (
          <motion.div key="s" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="[grid-area:1/1]"><span className="sr-only">Loading</span>{skeleton ?? built}</motion.div>
        ) : (
          <motion.div key="c" initial={reduce ? false : { opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.4 }} className="[grid-area:1/1]">{children}</motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { SkeletonLoader, Skeleton };
