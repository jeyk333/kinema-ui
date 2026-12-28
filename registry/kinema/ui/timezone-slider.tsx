"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Zone = { id: string; label: string; offset: number };

const sky = (h: number) => {
  // Night → dawn → day → dusk colours by hour.
  if (h < 5 || h >= 21) return { bg: "oklch(0.28 0.06 270)", fg: "oklch(0.92 0.02 270)", icon: "🌙" };
  if (h < 8) return { bg: "oklch(0.78 0.11 50)", fg: "oklch(0.3 0.05 40)", icon: "🌅" };
  if (h < 17) return { bg: "oklch(0.86 0.08 220)", fg: "oklch(0.3 0.05 240)", icon: "☀️" };
  return { bg: "oklch(0.7 0.13 30)", fg: "oklch(0.25 0.05 30)", icon: "🌇" };
};
const fmt = (m: number) => {
  const t = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const mm = t % 60;
  return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/**
 * Find a time that works everywhere. Drag across the day and every city's
 * clock and sky change together; working hours (9 to 6) light up, and the
 * overlap where everyone is at work is marked on the track.
 */
function TimezoneSlider({ zones, defaultMinutes = 15 * 60, step = 15, className }: { zones: Zone[]; /** Minutes after midnight UTC. */ defaultMinutes?: number; step?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [m, setM] = React.useState(defaultMinutes);
  const track = React.useRef<HTMLDivElement>(null);
  const local = (z: Zone, t = m) => t + z.offset * 60;
  const working = (z: Zone, t: number) => {
    const h = ((((local(z, t) % 1440) + 1440) % 1440) / 60);
    return h >= 9 && h < 18;
  };
  // Overlap segments: UTC minutes where every zone is in working hours.
  const overlap: [number, number][] = [];
  for (let t = 0; t < 1440; t += 15) {
    const ok = zones.every((z) => working(z, t));
    if (ok) {
      const last = overlap[overlap.length - 1];
      if (last && last[1] === t) last[1] = t + 15;
      else overlap.push([t, t + 15]);
    }
  }
  const fromPointer = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    return Math.round(Math.max(0, Math.min(1439, ((x - r.left) / r.width) * 1440)) / step) * step;
  };
  const drag = React.useRef(false);
  const all = zones.every((z) => working(z, m));

  return (
    <div data-slot="timezone-slider" className={cn("w-full max-w-xl", className)}>
      <ul className="grid gap-2">
        {zones.map((z) => {
          const t = local(z);
          const h = (((t % 1440) + 1440) % 1440) / 60;
          const s = sky(h);
          const work = working(z, m);
          return (
            <motion.li key={z.id} className="flex items-center gap-3 rounded-xl px-3 py-2" animate={{ backgroundColor: s.bg, color: s.fg }} transition={{ duration: reduce ? 0 : 0.4 }}>
              <motion.span key={s.icon} initial={reduce ? false : { scale: 0.4, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} className="text-lg" aria-hidden="true">{s.icon}</motion.span>
              <span className="flex-1 text-sm font-medium">{z.label}</span>
              {work && <span className="rounded-full bg-black/10 px-2 py-0.5 text-[11px] font-medium">At work</span>}
              <span className="w-20 text-right text-sm font-semibold tabular-nums">{fmt(t)}</span>
            </motion.li>
          );
        })}
      </ul>
      <div className="mt-5">
        <div
          ref={track}
          className="relative h-10 cursor-ew-resize touch-none rounded-lg bg-[linear-gradient(90deg,oklch(0.28_0.06_270),oklch(0.78_0.11_50)_25%,oklch(0.86_0.08_220)_45%,oklch(0.86_0.08_220)_65%,oklch(0.7_0.13_30)_80%,oklch(0.28_0.06_270))]"
          onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setM(fromPointer(e.clientX)); }}
          onPointerMove={(e) => drag.current && setM(fromPointer(e.clientX))}
          onPointerUp={() => (drag.current = false)}
        >
          {overlap.map(([a, b]) => (
            <span key={a} className="absolute inset-y-1 rounded-md border-2 border-white/80 bg-white/25" style={{ left: `${(a / 1440) * 100}%`, width: `${((b - a) / 1440) * 100}%` }} aria-hidden="true" />
          ))}
          <motion.span
            role="slider"
            tabIndex={0}
            aria-label="Meeting time (UTC)"
            aria-valuemin={0}
            aria-valuemax={1439}
            aria-valuenow={m}
            aria-valuetext={`${fmt(m)} UTC${all ? ", everyone is at work" : ""}`}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : e.key === "PageUp" ? 60 : e.key === "PageDown" ? -60 : 0;
              if (!d) return;
              e.preventDefault();
              setM((x) => Math.max(0, Math.min(1439, x + d)));
            }}
            className="absolute top-1/2 -mt-6 -ml-[3px] h-12 w-1.5 rounded-full bg-foreground shadow-[0_0_0_3px_var(--background)] outline-none focus-visible:ring-4 focus-visible:ring-ring/50"
            animate={{ left: `${(m / 1440) * 100}%` }}
            transition={{ type: "spring", visualDuration: 0.15, bounce: 0 }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground"><span>00:00 UTC</span><span>12:00</span><span>23:59</span></div>
        <p className="mt-2 text-sm" aria-live="polite">{all ? <span className="font-medium text-success">Everyone is at work. Good time to meet.</span> : <span className="text-muted-foreground">{overlap.length ? "Drag into the outlined area to find a time that suits everyone." : "There's no time when everyone is at work."}</span>}</p>
      </div>
    </div>
  );
}

export { TimezoneSlider };
export type { Zone as TimeZoneCity };
