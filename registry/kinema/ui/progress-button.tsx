"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A button that becomes its own progress bar: it fills left to right while
 * the task runs, then morphs into a tick (or a shake and cross on failure)
 * and resets. Pass an async `onRun` that reports progress.
 */
function ProgressButton({ children, onRun, doneLabel = "Done", className }: { children: React.ReactNode; /** Call `progress(0..1)` as you go; throw to show failure. */ onRun?: (progress: (p: number) => void) => Promise<void>; doneLabel?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [state, setState] = React.useState<"idle" | "run" | "done" | "fail">("idle");
  const [p, setP] = React.useState(0);
  const run = async () => {
    if (state !== "idle") return;
    setState("run"); setP(0);
    try {
      if (onRun) await onRun(setP);
      else await new Promise<void>((r) => { let x = 0; const t = setInterval(() => { x += 0.04 + Math.random() * 0.06; setP(Math.min(1, x)); if (x >= 1) { clearInterval(t); r(); } }, 80); });
      setP(1); setState("done");
    } catch { setState("fail"); }
    setTimeout(() => { setState("idle"); setP(0); }, 1800);
  };
  return (
    <motion.button
      type="button"
      data-slot="progress-button"
      onClick={run}
      aria-busy={state === "run"}
      animate={state === "fail" && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
      className={cn("relative inline-flex h-11 min-w-40 items-center justify-center overflow-hidden rounded-xl px-5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", state === "done" ? "bg-emerald-600 text-white" : state === "fail" ? "bg-red-600 text-white" : state === "run" ? "bg-primary/25 text-foreground" : "bg-primary text-primary-foreground", className)}
    >
      {state === "run" && <motion.span aria-hidden="true" className="absolute inset-y-0 left-0 bg-primary" animate={{ width: `${p * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={state} className={cn("relative flex items-center gap-2", state === "run" && "text-primary-foreground mix-blend-difference")} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}>
          {state === "idle" && children}
          {state === "run" && <span className="tabular-nums">{Math.round(p * 100)}%</span>}
          {state === "done" && <><Check className="size-4" strokeWidth={3} />{doneLabel}</>}
          {state === "fail" && <><X className="size-4" strokeWidth={3} />Try again</>}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">{state === "done" ? doneLabel : state === "fail" ? "Failed" : ""}</span>
    </motion.button>
  );
}

export { ProgressButton };
