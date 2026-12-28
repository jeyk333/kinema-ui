"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

type Chapter = { start: number; title: string };

const fmt = (s: number) => {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

/**
 * A video-style scrubber split into chapters. Hover anywhere for a time and
 * chapter preview, and the chapter under the pointer swells. Drag the thumb
 * or click to jump; arrow keys skip 5 seconds, Shift skips 30.
 */
function TimelineScrubber({
  duration,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  chapters = [],
  buffered,
  className,
  "aria-label": ariaLabel = "Seek",
}: {
  /** Total length in seconds. */
  duration: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (seconds: number) => void;
  chapters?: Chapter[];
  /** Seconds loaded so far, drawn as a lighter fill. */
  buffered?: number;
  className?: string;
  "aria-label"?: string;
}) {
  const reduce = useReducedMotion();
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const [hover, setHover] = React.useState<number | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const trackRef = React.useRef<HTMLDivElement>(null);

  const segs = (chapters.length ? [...chapters].sort((a, b) => a.start - b.start) : [{ start: 0, title: "" }]).map((c, i, arr) => ({
    ...c,
    end: arr[i + 1]?.start ?? duration,
  }));
  const chapterAt = (t: number) => segs.find((c) => t >= c.start && t < c.end) ?? segs[segs.length - 1];
  const clamp = (t: number) => Math.min(duration, Math.max(0, t));
  const timeAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return clamp(((clientX - r.left) / r.width) * duration);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 30 : 5;
    let t: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") t = value + step;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") t = value - step;
    else if (e.key === "Home") t = 0;
    else if (e.key === "End") t = duration;
    else if (e.key === "PageDown") t = segs.find((c) => c.start > value + 0.5)?.start ?? duration;
    else if (e.key === "PageUp") t = [...segs].reverse().find((c) => c.start < value - 1)?.start ?? 0;
    if (t === null) return;
    e.preventDefault();
    setValue(clamp(t));
  };

  const peek = hover ?? (dragging ? value : null);
  const peekChapter = peek !== null ? chapterAt(peek) : null;
  const cur = chapterAt(value);
  const pct = (t: number) => `${(t / duration) * 100}%`;

  return (
    <div data-slot="timeline-scrubber" className={cn("grid w-full gap-2", className)}>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={Math.round(value)}
        aria-valuetext={`${fmt(value)} of ${fmt(duration)}${cur.title ? `, ${cur.title}` : ""}`}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => {
          const t = timeAt(e.clientX);
          setHover(t);
          if (dragging) setValue(t);
        }}
        onPointerLeave={() => !dragging && setHover(null)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          setValue(timeAt(e.clientX));
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="group relative flex h-6 cursor-pointer touch-none items-center rounded outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
      >
        <div className="relative flex h-full w-full items-center gap-[3px]">
          {segs.map((c, i) => {
            const width = ((c.end - c.start) / duration) * 100;
            const active = peekChapter === c;
            const played = Math.min(1, Math.max(0, (value - c.start) / (c.end - c.start)));
            const loaded = buffered !== undefined ? Math.min(1, Math.max(0, (buffered - c.start) / (c.end - c.start))) : 0;
            return (
              <motion.div
                key={i}
                data-slot="timeline-scrubber-chapter"
                className="relative overflow-hidden rounded-full bg-muted"
                style={{ width: `calc(${width}% - 3px)` }}
                animate={{ height: active ? 8 : 4 }}
                transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.25, bounce: 0.3 }}
              >
                {loaded > 0 && <div className="absolute inset-y-0 left-0 bg-foreground/15" style={{ width: `${loaded * 100}%` }} />}
                <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${played * 100}%` }} />
              </motion.div>
            );
          })}
        </div>
        <motion.span
          aria-hidden="true"
          data-slot="timeline-scrubber-thumb"
          className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow"
          style={{ left: pct(value) }}
          animate={{ scale: dragging ? 1.35 : hover !== null ? 1.1 : 1 }}
        />
        <AnimatePresence>
          {peek !== null && (
            <motion.div
              key="peek"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4, transition: { duration: 0.1 } }}
              className="pointer-events-none absolute bottom-full mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-center text-xs whitespace-nowrap text-background shadow-lg"
              style={{ left: `clamp(48px, ${pct(peek)}, calc(100% - 48px))` }}
            >
              {peekChapter?.title && <div className="font-medium">{peekChapter.title}</div>}
              <div className="tabular-nums opacity-80">{fmt(peek)}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          {fmt(value)}
          {cur.title && <span className="ml-2 text-foreground/80">{cur.title}</span>}
        </span>
        <span>{fmt(duration)}</span>
      </div>
    </div>
  );
}

export { TimelineScrubber };
export type { Chapter as TimelineChapter };
