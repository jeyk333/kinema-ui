"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Pull down to refresh, for web apps. Drag the list down past the line and
 * let go: a stretchy drop turns into a spinner while `onRefresh` runs, then
 * the list springs back. Rubber-banding keeps it feeling physical.
 */
function PullToRefresh({
  onRefresh,
  children,
  threshold = 72,
  height = 360,
  className,
}: {
  onRefresh: () => Promise<unknown>;
  children: React.ReactNode;
  threshold?: number;
  /** Height of the scroll area. */
  height?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const [state, setState] = React.useState<"idle" | "pulling" | "ready" | "refreshing" | "done">("idle");
  const start = React.useRef<number | null>(null);
  const progress = useTransform(y, [0, threshold], [0, 1], { clamp: true });
  const dropH = useTransform(y, (v) => Math.max(0, Math.min(v, threshold * 1.6) - 26));
  const rotate = useTransform(y, [0, threshold * 2], [0, 270]);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.25 };

  const refresh = async () => {
    setState("refreshing");
    animate(y, 56, spring);
    try {
      await onRefresh();
    } finally {
      setState("done");
      setTimeout(() => {
        animate(y, 0, spring);
        setState("idle");
      }, 450);
    }
  };

  return (
    <div data-slot="pull-to-refresh" className={cn("relative overflow-hidden rounded-xl border bg-card", className)} style={{ height }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-3" aria-hidden={state === "idle"}>
        {state === "refreshing" || state === "done" ? (
          <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="grid size-8 place-items-center rounded-full bg-foreground text-background shadow-md">
            {state === "done" ? (
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            ) : (
              <span className="size-4 animate-spin rounded-full border-2 border-background/30 border-t-background" />
            )}
          </motion.span>
        ) : (
          <div className="flex flex-col items-center">
            {/* Stretchy drop */}
            <motion.span className="w-8 rounded-full bg-foreground/90" style={{ height: dropH, opacity: progress, borderRadius: 16 }} />
            <motion.span className="-mt-8 grid size-8 place-items-center rounded-full bg-foreground text-background shadow-md" style={{ scale: progress, rotate }}>
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3" />
              </svg>
            </motion.span>
          </div>
        )}
      </div>
      <span className="sr-only" role="status">
        {state === "refreshing" ? "Refreshing" : state === "done" ? "Updated" : ""}
      </span>
      <motion.div
        ref={scrollRef}
        style={{ y }}
        className="relative h-full touch-pan-x overflow-y-auto overscroll-contain bg-card"
        onPointerDown={(e) => {
          if (state === "refreshing" || (scrollRef.current?.scrollTop ?? 0) > 0) return;
          start.current = e.clientY;
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          const d = e.clientY - start.current;
          if (d <= 0) {
            y.set(0);
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          // Rubber band: the further you pull, the harder it gets.
          const v = threshold * 2.2 * (1 - Math.exp(-d / (threshold * 2.2)));
          y.set(v);
          setState(v >= threshold ? "ready" : "pulling");
        }}
        onPointerUp={() => {
          if (start.current === null) return;
          start.current = null;
          if (y.get() >= threshold) void refresh();
          else {
            animate(y, 0, spring);
            setState("idle");
          }
        }}
      >
        {children}
      </motion.div>
      <button type="button" onClick={() => void refresh()} className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-2 focus:z-10 focus:rounded-md focus:bg-background focus:px-2 focus:py-1 focus:text-xs focus:shadow">
        Refresh
      </button>
    </div>
  );
}

export { PullToRefresh };
