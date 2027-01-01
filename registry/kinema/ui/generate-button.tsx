"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCw, Sparkles, Square } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Phase = "idle" | "running" | "done";

/**
 * One button for the whole life of a generation. It starts as Generate,
 * becomes Stop with a light circling its edge while the model works, and
 * settles on Regenerate once there's a result. Pressing Stop aborts the run.
 */
function GenerateButton({
  onGenerate,
  label = "Generate",
  stopLabel = "Stop",
  againLabel = "Regenerate",
  className,
}: {
  /** Do the work. The signal aborts when Stop is pressed. Simulated when missing. */
  onGenerate?: (signal: AbortSignal) => Promise<void>;
  label?: string;
  stopLabel?: string;
  againLabel?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = React.useState<Phase>("idle");
  const ctrl = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => ctrl.current?.abort(), []);

  const run = async () => {
    if (phase === "running") {
      ctrl.current?.abort();
      return;
    }
    const c = new AbortController();
    ctrl.current = c;
    setPhase("running");
    try {
      await (onGenerate
        ? onGenerate(c.signal)
        : new Promise<void>((resolve, reject) => {
            const t = setTimeout(resolve, 2600);
            c.signal.addEventListener("abort", () => {
              clearTimeout(t);
              reject(new Error("aborted"));
            });
          }));
      if (!c.signal.aborted) setPhase("done");
    } catch {
      if (ctrl.current === c) setPhase("idle");
    }
  };

  const running = phase === "running";
  const Icon = running ? Square : phase === "done" ? RotateCw : Sparkles;
  const text = running ? stopLabel : phase === "done" ? againLabel : label;

  return (
    <motion.button
      data-slot="generate-button"
      type="button"
      layout={!reduce}
      onClick={run}
      aria-busy={running}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }}
      className={cn(
        "relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-full px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
        running ? "bg-card text-foreground" : "bg-primary text-primary-foreground",
        className
      )}
    >
      {/* The light that circles the edge while running. */}
      <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300", running ? "opacity-100" : "opacity-0")}>
        <span
          className={cn("absolute inset-[-150%]", running && !reduce && "animate-[spin_1.6s_linear_infinite]")}
          style={{ background: "conic-gradient(from 0deg, transparent 0 62%, var(--primary) 82%, transparent 100%)" }}
        />
        <span className="absolute inset-[1.5px] rounded-full bg-card" />
      </span>
      <span className="relative flex items-center gap-2">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={phase}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -60 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: 60 }}
            transition={{ type: "spring", visualDuration: 0.3, bounce: 0.3 }}
            className="grid place-items-center"
          >
            <Icon aria-hidden="true" className={cn("size-4", running && "size-3 fill-current")} />
          </motion.span>
        </AnimatePresence>
        <motion.span layout={reduce ? false : "position"}>{text}</motion.span>
      </span>
      <span role="status" className="sr-only">
        {running ? "Generating" : phase === "done" ? "Done" : ""}
      </span>
    </motion.button>
  );
}

export { GenerateButton };
