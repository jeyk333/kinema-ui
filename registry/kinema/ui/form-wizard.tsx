"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type WizardStep = {
  id: string;
  title: string;
  content: React.ReactNode;
  /** Return an error message to stay on this step. */
  validate?: () => string | null | undefined;
};

/**
 * A multi-step form. Steps slide in the direction you travel, the progress
 * line fills on a spring, done steps turn into ticks you can jump back to, and
 * a failed check shakes the panel and tells you what to fix.
 */
function FormWizard({ steps, onFinish, finishLabel = "Finish", className }: { steps: WizardStep[]; onFinish?: () => void; finishLabel?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const [error, setError] = React.useState<string | null>(null);
  const [shake, setShake] = React.useState(0);
  const panel = React.useRef<HTMLDivElement>(null);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.15 };

  const go = (n: number) => {
    if (n > i) {
      const err = steps[i].validate?.();
      if (err) { setError(err); setShake((s) => s + 1); return; }
    }
    setError(null);
    setDir(n > i ? 1 : -1);
    setI(n);
  };
  React.useEffect(() => {
    panel.current?.querySelector<HTMLElement>("input, select, textarea, button")?.focus({ preventScroll: true });
  }, [i]);

  const last = i === steps.length - 1;
  return (
    <div data-slot="form-wizard" className={cn("grid gap-6 rounded-2xl border bg-card p-6", className)}>
      <ol className="relative flex justify-between" aria-label="Progress">
        <div className="absolute inset-x-4 top-4 h-0.5 -translate-y-1/2 rounded bg-muted" aria-hidden="true">
          <motion.div className="h-full origin-left rounded bg-primary" animate={{ scaleX: steps.length > 1 ? i / (steps.length - 1) : 1 }} transition={spring} />
        </div>
        {steps.map((s, n) => (
          <li key={s.id} className="relative grid justify-items-center gap-1.5">
            <button type="button" disabled={n > i} onClick={() => go(n)} aria-current={n === i ? "step" : undefined} aria-label={`${s.title}${n < i ? ", done" : ""}`} className={cn("grid size-8 place-items-center rounded-full border-2 bg-card text-xs font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", n < i && "border-primary bg-primary text-primary-foreground", n === i && "border-primary text-primary", n > i && "text-muted-foreground")}>
              <AnimatePresence mode="popLayout" initial={false}>
                {n < i ? (
                  <motion.span key="tick" initial={reduce ? false : { scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={spring}><Check className="size-4" strokeWidth={3} /></motion.span>
                ) : (
                  <motion.span key="n" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}>{n + 1}</motion.span>
                )}
              </AnimatePresence>
            </button>
            <span className={cn("hidden text-xs sm:block", n === i ? "font-medium" : "text-muted-foreground")}>{s.title}</span>
          </li>
        ))}
      </ol>

      <motion.div key={shake} animate={shake && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : undefined} transition={{ duration: 0.35 }} className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            ref={panel}
            key={steps[i].id}
            custom={dir}
            initial={reduce ? false : { x: dir * 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { x: -dir * 40, opacity: 0 }}
            transition={spring}
            className="grid gap-4"
            role="group"
            aria-label={steps[i].title}
          >
            <h3 className="text-lg font-semibold">{steps[i].title}</h3>
            {steps[i].content}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <p role="alert" className="min-h-5 text-sm text-destructive">{error}</p>

      <div className="flex justify-between">
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="rounded-lg px-4 py-2 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:invisible">Back</button>
        <button
          type="button"
          onClick={() => {
            if (!last) return go(i + 1);
            const err = steps[i].validate?.();
            if (err) { setError(err); setShake((s) => s + 1); return; }
            setError(null);
            onFinish?.();
          }}
          className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {last ? finishLabel : "Continue"}
        </button>
      </div>
    </div>
  );
}

export { FormWizard };
