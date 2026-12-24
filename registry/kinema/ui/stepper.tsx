"use client";

import * as React from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

export interface Step {
  title: string;
  description?: string;
}

/**
 * Progress through a multi-step flow. The connector fills as you advance and
 * finished steps draw a tick. Steps you have reached can be clicked to go back.
 */
export function Stepper({
  steps,
  current,
  onStepClick,
  orientation = "horizontal",
  className,
}: {
  steps: Step[];
  /** Zero-based index of the step in progress. steps.length means all done. */
  current: number;
  onStepClick?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  const spring = useSprings();
  const vertical = orientation === "vertical";
  return (
    <ol data-slot="stepper" aria-label="Progress" className={cn("flex", vertical ? "flex-col" : "items-start", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const clickable = onStepClick && i <= current;
        const Tag = clickable ? "button" : "div";
        return (
          <li key={s.title} className={cn("relative flex", vertical ? "gap-3 pb-6 last:pb-0" : "flex-1 flex-col items-center text-center")}>
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn("absolute overflow-hidden rounded-full bg-border", vertical ? "top-9 bottom-1 left-[15px] w-0.5" : "top-[15px] right-[calc(-50%+20px)] left-[calc(50%+20px)] h-0.5")}
              >
                <motion.span
                  className="absolute inset-0 origin-left bg-primary"
                  style={{ transformOrigin: vertical ? "top" : "left" }}
                  initial={false}
                  animate={vertical ? { scaleY: done ? 1 : 0 } : { scaleX: done ? 1 : 0 }}
                  transition={spring.gentle}
                />
              </span>
            )}
            <Tag
              {...(clickable ? { type: "button" as const, onClick: () => onStepClick?.(i) } : {})}
              aria-current={active ? "step" : undefined}
              className={cn("group flex rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30", vertical ? "items-start gap-3 text-left" : "flex-col items-center gap-2", clickable && "cursor-pointer")}
            >
              <motion.span
                initial={false}
                animate={{ scale: active ? 1.08 : 1 }}
                transition={spring.snappy}
                className={cn(
                  "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors duration-300",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary bg-background text-foreground ring-4 ring-ring/15",
                  !done && !active && "border-border bg-background text-muted-foreground"
                )}
              >
                {done ? (
                  <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="[stroke-dasharray:1] animate-[kinema-draw_300ms_150ms_ease-out_both]" />
                  </svg>
                ) : (
                  i + 1
                )}
              </motion.span>
              <span className={cn("grid gap-0.5", !vertical && "px-2")}>
                <span className={cn("text-sm font-medium", !done && !active && "text-muted-foreground")}>{s.title}</span>
                {s.description && <span className="text-xs text-muted-foreground">{s.description}</span>}
                <span className="sr-only">{done ? "(completed)" : active ? "(current)" : ""}</span>
              </span>
            </Tag>
          </li>
        );
      })}
    </ol>
  );
}
