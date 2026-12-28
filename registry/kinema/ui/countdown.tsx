"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const UNITS = [
  ["days", 86400],
  ["hours", 3600],
  ["minutes", 60],
  ["seconds", 1],
] as const;

function Digit({ d, reduce }: { d: string; reduce: boolean | null }) {
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.62em] justify-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={d} initial={reduce ? false : { y: "-100%", filter: "blur(3px)" }} animate={{ y: 0, filter: "blur(0px)" }} exit={reduce ? { opacity: 0 } : { y: "100%", filter: "blur(3px)" }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.45, bounce: 0.2 }}>
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Counts down to a date. Each digit drops in from above as it changes and a
 * thin ring under each unit drains. Pass `target` as an ISO string or Date;
 * it renders a dash until mounted so server and client agree.
 */
function Countdown({ target, onDone, labels = true, rings = true, className }: { target: string | Date; onDone?: () => void; labels?: boolean; rings?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const end = React.useMemo(() => new Date(target).getTime(), [target]);
  const [now, setNow] = React.useState<number | null>(null);
  const fired = React.useRef(false);
  React.useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(t); };
  }, []);
  const left = now === null ? null : Math.max(0, Math.floor((end - now) / 1000));
  React.useEffect(() => {
    if (left === 0 && !fired.current) { fired.current = true; onDone?.(); }
  }, [left, onDone]);

  let rest = left ?? 0;
  const parts = UNITS.map(([name, s], i) => {
    const v = Math.floor(rest / s);
    rest -= v * s;
    const max = i === 0 ? 0 : i === 1 ? 24 : 60;
    return { name, v, frac: max ? v / max : 1 };
  });
  const sr = left === null ? "" : parts.map((p) => `${p.v} ${p.name}`).join(", ");

  return (
    <div data-slot="countdown" role="timer" aria-label={sr ? `${sr} left` : "Countdown"} className={cn("flex items-start gap-3 sm:gap-5", className)}>
      {parts.map((p, i) => (
        <React.Fragment key={p.name}>
          {i > 0 && <span className="text-4xl font-semibold text-muted-foreground/50 sm:text-5xl" aria-hidden="true">:</span>}
          <div className="grid justify-items-center gap-2" aria-hidden="true">
            <div className="relative grid place-items-center">
              {rings && (
                <svg viewBox="0 0 100 100" className="absolute size-[130%] -rotate-90 text-primary">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth="3" />
                  <motion.circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" pathLength={1} initial={false} animate={{ pathLength: left === null ? 0 : p.frac }} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.6, bounce: 0 }} />
                </svg>
              )}
              <span className="flex text-4xl font-semibold tabular-nums sm:text-5xl">
                {left === null ? <span className="w-[1.24em] text-center text-muted-foreground">–</span> : String(p.v).padStart(2, "0").split("").map((d, k) => <Digit key={k} d={d} reduce={reduce} />)}
              </span>
            </div>
            {labels && <span className="text-xs text-muted-foreground">{p.name}</span>}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

export { Countdown };
