"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The monthly / yearly switch for pricing pages. The pill slides, a savings
 * badge bounces in when yearly is chosen, and a little arrow doodle points at
 * it the first time to draw the eye.
 */
function PricingToggle({ value: valueProp, defaultValue = "yearly", onValueChange, savings = "Save 20%", className }: { value?: "monthly" | "yearly"; defaultValue?: "monthly" | "yearly"; onValueChange?: (v: "monthly" | "yearly") => void; savings?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const id = React.useId();
  const set = (v: "monthly" | "yearly") => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.3 };

  return (
    <div data-slot="pricing-toggle" className={cn("inline-flex items-center gap-3", className)}>
      <div role="radiogroup" aria-label="Billing period" className="relative flex rounded-full border bg-muted p-1 text-sm font-medium" onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); set(value === "monthly" ? "yearly" : "monthly"); } }}>
        {(["monthly", "yearly"] as const).map((v) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} tabIndex={value === v ? 0 : -1} onClick={() => set(v)} className={cn("relative rounded-full px-4 py-1.5 capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", value === v ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {value === v && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-background shadow-sm" transition={spring} />}
            <span className="relative">{v}</span>
          </button>
        ))}
      </div>
      <div className="relative">
        <AnimatePresence mode="popLayout">
          {value === "yearly" ? (
            <motion.span key="save" initial={reduce ? false : { scale: 0.5, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: -3 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: "spring", bounce: 0.55, visualDuration: 0.4 }} className="inline-block rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">{savings}</motion.span>
          ) : (
            <motion.button key="hint" type="button" onClick={() => set("yearly")} initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1 text-xs font-medium text-emerald-700 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><motion.path d="M25 7 C 18 1, 8 1, 3 7 M3 7 l5 -4 M3 7 l6 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} /></svg>
              {savings} yearly
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export { PricingToggle };
