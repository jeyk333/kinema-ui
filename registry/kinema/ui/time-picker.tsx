"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

function Column({ items, value, onChange, label, format }: { items: number[]; value: number; onChange: (v: number) => void; label: string; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const H = 36;
  const idx = Math.max(0, items.indexOf(value));
  React.useEffect(() => {
    ref.current?.scrollTo({ top: idx * H, behavior: reduce ? "auto" : "smooth" });
  }, [idx, reduce]);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onScroll={(e) => { const t = e.currentTarget; clearTimeout(timer.current); timer.current = setTimeout(() => { const i = Math.round(t.scrollTop / H); if (items[i] !== undefined && items[i] !== value) onChange(items[i]); }, 90); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); onChange(items[Math.min(items.length - 1, idx + 1)]); }
        if (e.key === "ArrowUp") { e.preventDefault(); onChange(items[Math.max(0, idx - 1)]); }
      }}
      className="relative h-[180px] w-16 snap-y snap-mandatory overflow-y-scroll rounded-lg outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-scrollbar]:hidden"
      style={{ paddingBlock: 72, maskImage: "linear-gradient(transparent, black 30%, black 70%, transparent)" }}
    >
      {items.map((n) => (
        <button key={n} type="button" role="option" aria-selected={n === value} tabIndex={-1} onClick={() => onChange(n)} className={cn("block h-9 w-full snap-center text-center text-lg tabular-nums transition-colors", n === value ? "font-semibold text-foreground" : "text-muted-foreground")}>{format(n)}</button>
      ))}
    </div>
  );
}

/**
 * A time picker with scrolling wheels for hours and minutes (and AM / PM).
 * Scroll, drag, click or use the arrow keys; the selection band stays put
 * while numbers glide through it.
 */
function TimePicker({ value: valueProp, defaultValue = { h: 9, m: 30 }, onValueChange, step = 5, hour12 = true, className }: { value?: { h: number; m: number }; defaultValue?: { h: number; m: number }; onValueChange?: (v: { h: number; m: number }) => void; step?: number; hour12?: boolean; className?: string }) {
  const [inner, setInner] = React.useState(defaultValue);
  const v = valueProp ?? inner;
  const set = (n: { h: number; m: number }) => { if (valueProp === undefined) setInner(n); onValueChange?.(n); };
  const pm = v.h >= 12;
  const uid = React.useId();
  const h12 = ((v.h + 11) % 12) + 1;
  const hours = hour12 ? Array.from({ length: 12 }, (_, i) => i + 1) : Array.from({ length: 24 }, (_, i) => i);
  const mins = Array.from({ length: 60 / step }, (_, i) => i * step);
  const label = `${hour12 ? h12 : String(v.h).padStart(2, "0")}:${String(v.m).padStart(2, "0")}${hour12 ? (pm ? " PM" : " AM") : ""}`;

  return (
    <div data-slot="time-picker" className={cn("inline-grid gap-2 rounded-2xl border bg-card p-3", className)}>
      <p className="text-center text-sm font-medium tabular-nums" aria-live="polite">{label}</p>
      <div className="relative flex items-center gap-1">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-lg bg-muted" />
        <div className="relative"><Column label="Hour" items={hours} value={hour12 ? h12 : v.h} format={(n) => (hour12 ? String(n) : String(n).padStart(2, "0"))} onChange={(n) => set({ ...v, h: hour12 ? (n % 12) + (pm ? 12 : 0) : n })} /></div>
        <span className="relative text-lg font-semibold">:</span>
        <div className="relative"><Column label="Minute" items={mins} value={v.m - (v.m % step)} format={(n) => String(n).padStart(2, "0")} onChange={(n) => set({ ...v, m: n })} /></div>
        {hour12 && (
          <div role="radiogroup" aria-label="AM or PM" className="relative ml-1 grid gap-1">
            {(["AM", "PM"] as const).map((x) => {
              const on = (x === "PM") === pm;
              return (
                <button key={x} type="button" role="radio" aria-checked={on} onClick={() => set({ ...v, h: (v.h % 12) + (x === "PM" ? 12 : 0) })} className="relative h-9 w-12 rounded-lg text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {on && <motion.span layoutId={`${uid}-ampm`} className="absolute inset-0 rounded-lg bg-primary" transition={{ type: "spring", visualDuration: 0.25, bounce: 0.25 }} />}
                  <span className={cn("relative", on ? "text-primary-foreground" : "text-muted-foreground")}>{x}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export { TimePicker };
