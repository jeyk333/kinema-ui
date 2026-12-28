"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A number field with − and + buttons. Digits roll in the direction of the
 * change, holding a button speeds up, you can still type, and hitting a limit
 * gives a small nudge.
 */
function NumberField({ value: valueProp, defaultValue = 1, onValueChange, min = 0, max = 99, step = 1, label, suffix, className }: { value?: number; defaultValue?: number; onValueChange?: (v: number) => void; min?: number; max?: number; step?: number; label: string; suffix?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [dir, setDir] = React.useState(1);
  const [edit, setEdit] = React.useState<string | null>(null);
  const [bump, setBump] = React.useState(0);
  const vRef = React.useRef(value);
  vRef.current = value;
  const set = (n: number) => {
    const c = Math.max(min, Math.min(max, Math.round(n / step) * step));
    if (c !== n) setBump((b) => b + 1);
    if (c === vRef.current) return;
    setDir(c > vRef.current ? 1 : -1);
    vRef.current = c;
    if (valueProp === undefined) setInner(c);
    onValueChange?.(c);
  };
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const hold = (d: number) => { set(vRef.current + d); const go = (ms: number) => (timer.current = setTimeout(() => { set(vRef.current + d); go(Math.max(40, ms * 0.8)); }, ms)); go(380); };
  const stop = () => clearTimeout(timer.current);
  React.useEffect(() => stop, []);
  const btn = "grid size-10 place-items-center text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:bg-accent disabled:opacity-35";

  return (
    <div data-slot="number-field" className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <motion.div key={bump} animate={bump && !reduce ? { x: [0, -4, 4, 0] } : undefined} transition={{ duration: 0.2 }} className="inline-flex w-fit items-center overflow-hidden rounded-xl border bg-background focus-within:ring-2 focus-within:ring-ring">
        <button type="button" tabIndex={-1} aria-label="Decrease" disabled={value <= min} onPointerDown={() => hold(-step)} onPointerUp={stop} onPointerLeave={stop} className={btn}><Minus className="size-4" /></button>
        <div className="relative grid h-10 min-w-16 place-items-center border-x px-2">
          <input
            id={id}
            role="spinbutton"
            inputMode="numeric"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            value={edit ?? String(value)}
            onFocus={() => setEdit(String(value))}
            onChange={(e) => setEdit(e.target.value.replace(/[^\d-]/g, ""))}
            onBlur={() => { if (edit !== null && edit !== "") set(Number(edit)); setEdit(null); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") { e.preventDefault(); set(value + step); setEdit(null); }
              if (e.key === "ArrowDown") { e.preventDefault(); set(value - step); setEdit(null); }
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className={cn("absolute inset-0 w-full bg-transparent text-center font-semibold tabular-nums outline-none", edit === null && "text-transparent caret-transparent")}
          />
          {edit === null && (
            <span className="pointer-events-none relative flex overflow-hidden font-semibold tabular-nums" aria-hidden="true">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.span key={value} custom={dir} initial={reduce ? false : { y: dir * 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: -dir * 18, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }}>{value}</motion.span>
              </AnimatePresence>
              {suffix && <span className="ml-1 text-sm font-normal text-muted-foreground">{suffix}</span>}
            </span>
          )}
        </div>
        <button type="button" tabIndex={-1} aria-label="Increase" disabled={value >= max} onPointerDown={() => hold(step)} onPointerUp={stop} onPointerLeave={stop} className={btn}><Plus className="size-4" /></button>
      </motion.div>
    </div>
  );
}

export { NumberField };
