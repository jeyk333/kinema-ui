"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Brain, Check, Globe, PenLine, TriangleAlert, Wrench } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STATES = {
  thinking: { icon: Brain, label: "Thinking", color: "oklch(0.6 0.17 290)" },
  searching: { icon: Globe, label: "Searching the web", color: "oklch(0.6 0.15 230)" },
  tool: { icon: Wrench, label: "Using a tool", color: "oklch(0.65 0.15 60)" },
  writing: { icon: PenLine, label: "Writing", color: "oklch(0.62 0.15 160)" },
  done: { icon: Check, label: "Done", color: "oklch(0.62 0.17 150)" },
  error: { icon: TriangleAlert, label: "Something went wrong", color: "oklch(0.6 0.22 25)" },
} as const;
export type AiState = keyof typeof STATES;

/**
 * A compact status line for an AI assistant: the icon morphs between states,
 * a shimmer runs across the label while it works, an elapsed timer counts up,
 * and an optional detail ("reading docs.motion.dev") slides in underneath.
 */
function AiStatus({ state, detail, startedAt, className }: { state: AiState; detail?: string; /** ms timestamp; shows elapsed seconds while working. */ startedAt?: number; className?: string }) {
  const reduce = useReducedMotion();
  const s = STATES[state];
  const busy = state !== "done" && state !== "error";
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!busy || !startedAt) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => { clearInterval(t); };
  }, [busy, startedAt]);
  const secs = startedAt && now ? Math.max(0, (now - startedAt) / 1000) : null;

  return (
    <div data-slot="ai-status" role="status" aria-live="polite" className={cn("inline-grid gap-1", className)}>
      <div className="flex items-center gap-2 text-sm">
        <span className="relative grid size-7 place-items-center rounded-full" style={{ background: `color-mix(in oklch, ${s.color} 15%, transparent)`, color: s.color }}>
          {busy && !reduce && <motion.span className="absolute inset-0 rounded-full border-2 border-current border-t-transparent" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={state} initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.35 }}><s.icon className="size-3.5" /></motion.span>
          </AnimatePresence>
        </span>
        <span className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={state} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} className={cn("inline-block font-medium", busy && !reduce && "bg-[linear-gradient(90deg,currentColor_30%,color-mix(in_oklch,currentColor_30%,transparent)_50%,currentColor_70%)] bg-[length:200%_100%] bg-clip-text text-transparent [animation:kinema-ai-shine_1.6s_linear_infinite]")} style={{ color: busy ? undefined : s.color }}>
              {s.label}{busy ? "…" : ""}
            </motion.span>
          </AnimatePresence>
        </span>
        {secs !== null && busy && <span className="text-xs tabular-nums text-muted-foreground">{secs.toFixed(1)}s</span>}
      </div>
      <AnimatePresence initial={false}>
        {detail && (
          <motion.p key={detail} initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="truncate pl-9 text-xs text-muted-foreground">{detail}</motion.p>
        )}
      </AnimatePresence>
      <style>{"@keyframes kinema-ai-shine{from{background-position:100% 0}to{background-position:-100% 0}}"}</style>
    </div>
  );
}

export { AiStatus };
