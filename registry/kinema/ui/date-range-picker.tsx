"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type DateRange = { from: Date | null; to: Date | null };

const DAY = 86400000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a: Date | null, b: Date | null) => !!a && !!b && a.getTime() === b.getTime();
const fmt = (d: Date | null) => (d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "…");
const monthName = (y: number, m: number) => new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

function monthDays(y: number, m: number) {
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(y, m + 1, 0).getDate();
  return { lead, days: Array.from({ length: count }, (_, i) => new Date(y, m, i + 1)) };
}

/**
 * Two months side by side. Click a start and an end; while choosing, the
 * range follows your pointer. The band between the dates fills in from the
 * start, and presets jump straight to common ranges.
 */
function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  today: todayProp,
  presets = true,
  className,
}: {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (r: DateRange) => void;
  /** Pass a fixed date to keep server and client renders identical. */
  today?: Date;
  presets?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [today] = React.useState(() => startOfDay(todayProp ?? new Date(2026, 11, 14)));
  const [inner, setInner] = React.useState<DateRange>(defaultValue ?? { from: null, to: null });
  const value = valueProp ?? inner;
  const set = (r: DateRange) => {
    if (valueProp === undefined) setInner(r);
    onValueChange?.(r);
  };
  const [view, setView] = React.useState({ y: today.getFullYear(), m: today.getMonth() });
  const [dir, setDir] = React.useState(1);
  const [hover, setHover] = React.useState<Date | null>(null);
  const [focus, setFocus] = React.useState<Date>(value.from ?? today);
  const gridRef = React.useRef<HTMLDivElement>(null);

  const picking = !!value.from && !value.to;
  const lo = value.from;
  const hi = value.to ?? (picking ? hover : null);
  const [a, b] = lo && hi && hi < lo ? [hi, lo] : [lo, hi];

  const pick = (d: Date) => {
    if (!value.from || value.to) return set({ from: d, to: null });
    if (d < value.from) return set({ from: d, to: value.from });
    set({ from: value.from, to: d });
  };
  const shift = (n: number) => {
    setDir(n);
    setView((v) => {
      const d = new Date(v.y, v.m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };
  const preset = (days: number) => {
    const from = new Date(today.getTime() - (days - 1) * DAY);
    set({ from, to: today });
    setDir(-1);
    setView({ y: from.getFullYear(), m: from.getMonth() });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) {
      e.preventDefault();
      const n = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() + map[e.key]);
      setFocus(n);
      if (picking) setHover(n);
      const second = new Date(view.y, view.m + 1, 1);
      if (n < new Date(view.y, view.m, 1)) shift(-1);
      else if (n >= new Date(second.getFullYear(), second.getMonth() + 1, 1)) shift(1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(focus);
    }
  };
  React.useEffect(() => {
    const el = gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${focus.getTime()}"]`);
    if (el && gridRef.current?.contains(document.activeElement)) el.focus();
  }, [focus, view]);

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.15 };

  const renderMonth = (y: number, m: number) => {
    const { lead, days } = monthDays(y, m);
    return (
      <div className="grid gap-2">
        <p className="text-center text-sm font-semibold">{monthName(y, m)}</p>
        <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground" aria-hidden="true">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1" role="group" aria-label={monthName(y, m)}>
          {Array.from({ length: lead }, (_, i) => <span key={"l" + i} />)}
          {days.map((d) => {
            const isStart = same(d, a);
            const isEnd = same(d, b);
            const inRange = a && b && d > a && d < b;
            const isToday = same(d, today);
            const col = (d.getDay() + 6) % 7;
            return (
              <div key={d.getTime()} className="relative h-9">
                {(inRange || (isStart && b && !same(a, b)) || (isEnd && a && !same(a, b))) && (
                  <motion.span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-y-0.5 bg-primary/12",
                      isStart ? "left-1/2 right-0" : isEnd ? "left-0 right-1/2" : "inset-x-0",
                      col === 0 && inRange && "rounded-l-full",
                      col === 6 && inRange && "rounded-r-full"
                    )}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  />
                )}
                <button
                  type="button"
                  data-day={d.getTime()}
                  tabIndex={same(d, focus) ? 0 : -1}
                  aria-pressed={!!(isStart || isEnd || inRange)}
                  aria-label={d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                  onClick={() => { setFocus(d); pick(d); }}
                  onPointerEnter={() => picking && setHover(d)}
                  onKeyDown={onKey}
                  className={cn(
                    "relative mx-auto grid size-9 place-items-center rounded-full text-sm tabular-nums outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                    isToday && "font-semibold underline decoration-primary decoration-2 underline-offset-4"
                  )}
                >
                  {(isStart || isEnd) && <motion.span layoutId={isStart ? "drp-start" : "drp-end"} transition={spring} className="absolute inset-0 rounded-full bg-primary" aria-hidden="true" />}
                  <span className={cn("relative", (isStart || isEnd) && "text-primary-foreground")}>{d.getDate()}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const nights = a && b ? Math.round((b.getTime() - a.getTime()) / DAY) : 0;
  const second = new Date(view.y, view.m + 1, 1);

  return (
    <div data-slot="date-range-picker" className={cn("inline-flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm sm:flex-row", className)}>
      {presets && (
        <div className="flex gap-1 overflow-x-auto sm:w-32 sm:flex-col sm:border-r sm:pr-3">
          {[["Last 7 days", 7], ["Last 14 days", 14], ["Last 30 days", 30], ["Last 90 days", 90]].map(([l, n]) => (
            <button key={l} type="button" onClick={() => preset(n as number)} className="shrink-0 rounded-lg px-2.5 py-1.5 text-left text-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">{l}</button>
          ))}
          <button type="button" onClick={() => set({ from: null, to: null })} className="shrink-0 rounded-lg px-2.5 py-1.5 text-left text-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Clear</button>
        </div>
      )}
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="grid size-8 place-items-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft className="size-4" /></button>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {fmt(a)} – {fmt(b)}{nights > 0 && <span className="ml-1 text-foreground">· {nights + 1} days</span>}
          </p>
          <button type="button" aria-label="Next month" onClick={() => shift(1)} className="grid size-8 place-items-center rounded-full outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"><ChevronRight className="size-4" /></button>
        </div>
        <div ref={gridRef} className="relative overflow-hidden" onPointerLeave={() => setHover(null)}>
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={`${view.y}-${view.m}`}
              custom={dir}
              initial={reduce ? false : { x: dir * 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { x: -dir * 60, opacity: 0 }}
              transition={spring}
              className="grid gap-6 sm:grid-cols-2"
            >
              {renderMonth(view.y, view.m)}
              <div className="hidden sm:block">{renderMonth(second.getFullYear(), second.getMonth())}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export { DateRangePicker };
