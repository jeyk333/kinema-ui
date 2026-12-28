"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Add to cart that turns into a counter. Press Add and the button morphs into
 * − count + controls; going back to zero morphs it back. Digits roll in the
 * direction you changed them, and holding + or − repeats.
 */
function QuantityStepper({ value: valueProp, defaultValue = 0, onValueChange, min = 0, max = 99, label = "Add", className }: { value?: number; defaultValue?: number; onValueChange?: (v: number) => void; min?: number; max?: number; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [dir, setDir] = React.useState(1);
  const valRef = React.useRef(value);
  valRef.current = value;
  const set = (v: number) => {
    const n = Math.max(min, Math.min(max, v));
    if (n === valRef.current) return;
    setDir(Math.sign(n - valRef.current));
    valRef.current = n;
    if (valueProp === undefined) setInner(n);
    onValueChange?.(n);
  };
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const hold = (d: number) => {
    set(valRef.current + d);
    const go = (delay: number) => (timer.current = setTimeout(() => { set(valRef.current + d); go(Math.max(50, delay * 0.8)); }, delay));
    go(400);
  };
  const stop = () => clearTimeout(timer.current);
  React.useEffect(() => stop, []);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.25 };
  const open = value > 0;

  return (
    <motion.div data-slot="quantity-stepper" layout transition={spring} className={cn("inline-flex h-10 items-center overflow-hidden rounded-full bg-foreground text-background", className)} style={{ borderRadius: 999 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {open ? (
          <motion.div key="open" className="flex items-center" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={spring}>
            <button type="button" aria-label="Decrease" onPointerDown={() => hold(-1)} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), set(value - 1))} className="grid size-10 place-items-center text-lg outline-none hover:bg-background/10 focus-visible:bg-background/15">−</button>
            <span className="relative inline-flex h-10 w-8 items-center justify-center overflow-hidden font-semibold tabular-nums" aria-live="polite" aria-label={`Quantity ${value}`}>
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.span key={value} custom={dir} initial={reduce ? false : { y: dir * 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: -dir * 18, opacity: 0 }} transition={spring}>{value}</motion.span>
              </AnimatePresence>
            </span>
            <button type="button" aria-label="Increase" disabled={value >= max} onPointerDown={() => hold(1)} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), set(value + 1))} className="grid size-10 place-items-center text-lg outline-none hover:bg-background/10 focus-visible:bg-background/15 disabled:opacity-40">+</button>
          </motion.div>
        ) : (
          <motion.button key="add" type="button" onClick={() => set(1)} className="flex h-10 items-center gap-1.5 px-5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring" initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={spring}>
            <span aria-hidden="true">+</span> {label}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export { QuantityStepper };
