"use client";

import * as React from "react";
import { animate, useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A number that counts up from zero the first time it scrolls into view,
 * easing out so the last digits settle slowly. Good for stats strips.
 */
function CountUp({ to, from = 0, duration = 1.6, decimals = 0, prefix = "", suffix = "", locale = "en-US", className }: { to: number; from?: number; /** Seconds. */ duration?: number; decimals?: number; prefix?: string; suffix?: string; locale?: string; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const fmt = React.useCallback((n: number) => `${prefix}${n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`, [prefix, suffix, decimals, locale]);
  React.useEffect(() => {
    if (!seen || !ref.current) return;
    if (reduce) { ref.current.textContent = fmt(to); return; }
    const c = animate(from, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(v); } });
    return () => { c.stop(); };
  }, [seen, to, from, duration, reduce, fmt]);
  return <span data-slot="count-up" className={cn("tabular-nums", className)}><span className="sr-only">{fmt(to)}</span><span ref={ref} aria-hidden="true">{fmt(from)}</span></span>;
}

export { CountUp };
