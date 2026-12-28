"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Slot = { time: string; taken?: boolean };

const DAY = 86400000;

/**
 * Pick a day from a strip, then a time. Days slide by a week at a time, the
 * selection pill glides between slots, taken slots are struck through, and the
 * chosen slot grows a Confirm button.
 */
function BookingSlots({
  start,
  days = 14,
  slotsFor,
  onConfirm,
  className,
}: {
  /** First bookable day, e.g. "2026-12-14". Fixed so renders match. */
  start: string;
  days?: number;
  /** Return the slots for a date (ISO yyyy-mm-dd). */
  slotsFor: (iso: string) => Slot[];
  onConfirm?: (iso: string, time: string) => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const base = React.useMemo(() => new Date(start + "T00:00:00").getTime(), [start]);
  const all = React.useMemo(() => Array.from({ length: days }, (_, i) => new Date(base + i * DAY)), [base, days]);
  const [page, setPage] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const [day, setDay] = React.useState(0);
  const [time, setTime] = React.useState<string | null>(null);
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const slots = slotsFor(iso(all[day]));
  const per = 7;
  const pages = Math.ceil(days / per);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.2 };
  const id = React.useId();

  return (
    <div data-slot="booking-slots" className={cn("grid w-full max-w-md gap-4 rounded-2xl border bg-card p-4", className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{all[day].toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous week" disabled={page === 0} onClick={() => { setDir(-1); setPage((p) => p - 1); }} className="grid size-8 place-items-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30"><ChevronLeft className="size-4" /></button>
          <button type="button" aria-label="Next week" disabled={page >= pages - 1} onClick={() => { setDir(1); setPage((p) => p + 1); }} className="grid size-8 place-items-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-30"><ChevronRight className="size-4" /></button>
        </div>
      </div>
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={page} custom={dir} initial={reduce ? false : { x: dir * 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { x: -dir * 80, opacity: 0 }} transition={spring} className="grid grid-cols-7 gap-1" role="radiogroup" aria-label="Day">
            {all.slice(page * per, page * per + per).map((d, k) => {
              const i = page * per + k;
              const on = i === day;
              const full = slotsFor(iso(d)).every((s) => s.taken);
              return (
                <button key={i} type="button" role="radio" aria-checked={on} disabled={full} aria-label={d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) + (full ? ", fully booked" : "")} onClick={() => { setDay(i); setTime(null); }} className="relative grid justify-items-center gap-0.5 rounded-xl py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35">
                  {on && <motion.span layoutId={`${id}-day`} className="absolute inset-0 rounded-xl bg-primary" transition={spring} />}
                  <span className={cn("relative text-[11px]", on ? "text-primary-foreground/80" : "text-muted-foreground")}>{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                  <span className={cn("relative text-base font-semibold tabular-nums", on && "text-primary-foreground")}>{d.getDate()}</span>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
      <motion.div layout transition={spring} className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Time">
        {slots.map((s) => {
          const on = time === s.time;
          if (on)
            return (
              <motion.div layout key={iso(all[day]) + s.time} transition={spring} className="col-span-3 flex h-10 overflow-hidden rounded-lg border border-primary text-sm">
                <button type="button" role="radio" aria-checked onClick={() => setTime(null)} className="flex-1 bg-muted font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">{s.time}</button>
                <motion.button type="button" autoFocus initial={reduce ? false : { width: 0 }} animate={{ width: "50%" }} transition={spring} onClick={() => onConfirm?.(iso(all[day]), s.time)} className="overflow-hidden whitespace-nowrap bg-primary font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">Confirm {s.time}</motion.button>
              </motion.div>
            );
          return (
            <motion.button layout key={iso(all[day]) + s.time} type="button" role="radio" aria-checked={false} disabled={s.taken} onClick={() => setTime(s.time)} transition={spring} className={cn("h-10 rounded-lg border text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring", s.taken ? "text-muted-foreground/50 line-through" : "hover:border-primary")}>
              {s.time}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

export { BookingSlots };
