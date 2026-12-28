"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const MODES = { focus: { label: "Focus", min: 25, color: "oklch(0.65 0.19 20)" }, short: { label: "Short break", min: 5, color: "oklch(0.68 0.15 160)" }, long: { label: "Long break", min: 15, color: "oklch(0.62 0.15 250)" } } as const;
type Mode = keyof typeof MODES;

/**
 * A focus timer with a ring that drains as time passes, a gentle pulse at the
 * last minute, and session dots that fill as you finish rounds. Switching
 * modes recolours everything. Space starts and pauses.
 */
function PomodoroTimer({ minutes, speed = 1, onComplete, className }: { /** Override durations. */ minutes?: Partial<Record<Mode, number>>; /** Time multiplier, handy for demos. */ speed?: number; onComplete?: (mode: Mode) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [mode, setMode] = React.useState<Mode>("focus");
  const total = (minutes?.[mode] ?? MODES[mode].min) * 60;
  const [left, setLeft] = React.useState(total);
  const [running, setRunning] = React.useState(false);
  const [done, setDone] = React.useState(0);
  React.useEffect(() => { setLeft(total); setRunning(false); }, [mode, total]);
  React.useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * speed;
      last = now;
      setLeft((l) => {
        const n = Math.max(0, l - dt);
        if (n === 0) {
          setRunning(false);
          if (mode === "focus") setDone((d) => d + 1);
          onComplete?.(mode);
        }
        return n;
      });
    }, 200);
    return () => clearInterval(t);
  }, [running, speed, mode, onComplete]);
  const color = MODES[mode].color;
  const R = 92;
  const C = 2 * Math.PI * R;
  const mm = Math.floor(Math.ceil(left) / 60);
  const ss = Math.ceil(left) % 60;
  const lastMinute = running && left < 60;
  return (
    <div data-slot="pomodoro-timer" className={cn("flex flex-col items-center gap-5", className)} onKeyDown={(e) => { if (e.code === "Space" && (e.target as HTMLElement).tagName !== "BUTTON") { e.preventDefault(); setRunning((r) => !r); } }}>
      <div role="radiogroup" aria-label="Mode" className="flex rounded-full bg-muted p-1 text-sm">
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className="relative rounded-full px-3 py-1 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
            {mode === m && <motion.span layoutId="kinema-pomo-mode" className="absolute inset-0 rounded-full shadow-sm" style={{ background: color }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }} />}
            <span className={cn("relative", mode === m ? "text-white" : "text-muted-foreground")}>{MODES[m].label}</span>
          </button>
        ))}
      </div>
      <motion.div className="relative grid size-56 place-items-center" animate={lastMinute && !reduce ? { scale: [1, 1.02, 1] } : { scale: 1 }} transition={lastMinute ? { duration: 1, repeat: Infinity } : undefined}>
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
          <circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" className="stroke-muted" />
          <motion.circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - left / total), stroke: color }} transition={{ strokeDashoffset: { duration: 0.25, ease: "linear" }, stroke: { duration: 0.4 } }} />
        </svg>
        <div className="text-center">
          <div className="text-5xl font-semibold tracking-tight tabular-nums" role="timer" aria-live="off">{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</div>
          <div className="mt-1 text-sm text-muted-foreground">{MODES[mode].label}</div>
        </div>
      </motion.div>
      <div className="flex items-center gap-3">
        <motion.button type="button" whileTap={reduce ? undefined : { scale: 0.94 }} onClick={() => setRunning((r) => !r)} className="h-11 min-w-28 rounded-full px-6 text-sm font-semibold text-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" style={{ background: color }}>
          {running ? "Pause" : left < total ? "Resume" : "Start"}
        </motion.button>
        <button type="button" onClick={() => { setLeft(total); setRunning(false); }} className="h-11 rounded-full border px-4 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50">Reset</button>
      </div>
      <div className="flex items-center gap-2" role="img" aria-label={`${done % 4} of 4 focus sessions done`}>
        {[0, 1, 2, 3].map((i) => (
          <motion.span key={i} className="size-2.5 rounded-full border" animate={{ backgroundColor: i < done % 4 || (done > 0 && done % 4 === 0) ? MODES.focus.color : "rgba(0,0,0,0)", scale: i === (done - 1) % 4 ? [1, 1.5, 1] : 1 }} transition={{ duration: 0.4 }} />
        ))}
      </div>
      <span className="sr-only" role="status" aria-live="polite">{left === 0 ? `${MODES[mode].label} finished` : ""}</span>
    </div>
  );
}

export { PomodoroTimer };
