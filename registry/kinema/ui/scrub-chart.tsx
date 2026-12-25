"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

type Point = { label: string; value: number };

const fmtDefault = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(n);

/** Smooth path through points (monotone cubic), so the line never overshoots the data. */
function linePath(pts: [number, number][]) {
  if (pts.length < 2) return "";
  const n = pts.length;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += ` C${x0 + h},${y0 + t[i] * h} ${x1 - h},${y1 - t[i + 1] * h} ${x1},${y1}`;
  }
  return d;
}

/**
 * A line chart you read with your finger. Hover or drag to scrub: the cursor
 * snaps to points and the headline follows. Press and drag to measure the
 * change across a range. Arrow keys scrub too, Shift + arrows select a range.
 */
function ScrubChart({
  data,
  height = 220,
  format = fmtDefault,
  title,
  tone = "auto",
  className,
}: {
  data: Point[];
  height?: number;
  format?: (n: number) => string;
  title?: string;
  /** Line colour. "auto" is green when the series ends higher, red when lower. */
  tone?: "auto" | "primary" | "success" | "destructive";
  className?: string;
}) {
  const springs = useSprings();
  const reduce = useReducedMotion();
  const gradId = React.useId().replace(/:/g, "");
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [hover, setHover] = React.useState<number | null>(null);
  const [anchor, setAnchor] = React.useState<number | null>(null);
  const dragging = React.useRef(false);

  React.useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const padY = 12;
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const xAt = (i: number) => (data.length < 2 ? 0 : (i / (data.length - 1)) * width);
  const yAt = (v: number) => padY + (1 - (v - min) / span) * (height - padY * 2);
  const pts = data.map((d, i) => [xAt(i), yAt(d.value)] as [number, number]);
  const line = width ? linePath(pts) : "";
  const area = line ? `${line} L${width},${height} L0,${height} Z` : "";

  const last = data.length - 1;
  const active = hover ?? last;
  const first = data[0]?.value ?? 0;
  const resolvedTone = tone === "auto" ? ((data[last]?.value ?? 0) >= first ? "success" : "destructive") : tone;
  const color = `var(--${resolvedTone})`;

  // Cursor glides between points instead of jumping.
  const cx = useSpring(0, reduce ? { duration: 0 } : { stiffness: 520, damping: 42 });
  const cy = useSpring(0, reduce ? { duration: 0 } : { stiffness: 520, damping: 42 });
  React.useEffect(() => {
    if (!width || !data[active]) return;
    cx.set(xAt(active));
    cy.set(yAt(data[active].value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, width, data]);

  const draw = useMotionValue(reduce ? 1 : 0);
  React.useEffect(() => {
    if (!width || reduce) return;
    const c = animate(draw, 1, { duration: 1.1, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width > 0]);

  const indexFromEvent = (e: React.PointerEvent) => {
    const r = wrapRef.current!.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
    return Math.round((x / r.width) * last);
  };

  const range = anchor !== null && hover !== null && anchor !== hover ? ([Math.min(anchor, hover), Math.max(anchor, hover)] as const) : null;
  const delta = range ? data[range[1]].value - data[range[0]].value : null;
  const pct = range && data[range[0]].value !== 0 ? (delta! / Math.abs(data[range[0]].value)) * 100 : null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    let to: number | null = null;
    const at = hover ?? last;
    if (e.key === "ArrowRight") to = Math.min(last, at + 1);
    else if (e.key === "ArrowLeft") to = Math.max(0, at - 1);
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = last;
    else if (e.key === "Escape") {
      setAnchor(null);
      setHover(null);
      return;
    }
    if (to === null) return;
    e.preventDefault();
    if (e.shiftKey && anchor === null) setAnchor(at);
    if (!e.shiftKey) setAnchor(null);
    setHover(to);
  };

  const headline = range ? delta! : data[active]?.value ?? 0;
  const live = range
    ? `${data[range[0]].label} to ${data[range[1]].label}: ${delta! >= 0 ? "up" : "down"} ${format(Math.abs(delta!))}${pct !== null ? `, ${Math.abs(pct).toFixed(1)} percent` : ""}`
    : `${data[active]?.label}: ${format(data[active]?.value ?? 0)}`;

  return (
    <div data-slot="scrub-chart" className={cn("grid gap-3", className)}>
      <div className="flex items-end justify-between gap-4">
        <div className="grid gap-0.5">
          {title && <span className="text-sm text-muted-foreground">{title}</span>}
          <span data-slot="scrub-chart-value" className="text-3xl font-semibold tracking-tight tabular-nums">
            {range ? `${delta! >= 0 ? "+" : "−"}${format(Math.abs(headline))}` : format(headline)}
          </span>
        </div>
        <div className="grid justify-items-end gap-0.5 text-right">
          {range && pct !== null && (
            <motion.span
              key="pct"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums", delta! >= 0 ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}
            >
              {delta! >= 0 ? "↗" : "↘"} {Math.abs(pct).toFixed(1)}%
            </motion.span>
          )}
          <span className="text-xs text-muted-foreground tabular-nums">
            {range ? `${data[range[0]].label} → ${data[range[1]].label}` : data[active]?.label}
          </span>
        </div>
      </div>

      <div
        ref={wrapRef}
        role="slider"
        tabIndex={0}
        aria-label={title ?? "Chart"}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={active}
        aria-valuetext={live}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => setHover(indexFromEvent(e))}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          dragging.current = true;
          const i = indexFromEvent(e);
          setAnchor(i);
          setHover(i);
        }}
        onPointerUp={() => {
          dragging.current = false;
          setAnchor(null);
        }}
        onPointerLeave={() => {
          if (!dragging.current) {
            setHover(null);
            setAnchor(null);
          }
        }}
        className="relative cursor-crosshair touch-none rounded-lg outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
        style={{ height }}
      >
        {width > 0 && (
          <svg width={width} height={height} className="block overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
              <clipPath id={`${gradId}-clip`}>
                <rect x={0} y={-20} height={height + 40} width={reduce ? width + 8 : 0} />
              </clipPath>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={f} x1={0} x2={width} y1={height * f} y2={height * f} className="stroke-border" strokeDasharray="2 4" />
            ))}
            {range && (
              <motion.rect
                data-slot="scrub-chart-range"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, x: xAt(range[0]), width: xAt(range[1]) - xAt(range[0]) }}
                transition={springs.glide}
                y={0}
                height={height}
                className="fill-foreground/[0.05]"
              />
            )}
            <g clipPath={`url(#${gradId}-clip)`}>
              <ClipWidth draw={draw} width={width} id={`${gradId}-clip`} />
              <path d={area} fill={`url(#${gradId})`} />
              <path d={line} fill="none" stroke={color} strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {hover !== null && (
              <>
                <motion.line x1={cx} x2={cx} y1={0} y2={height} className="stroke-foreground/25" strokeWidth={1} />
                <motion.circle cx={cx} cy={cy} r={9} fill={color} opacity={0.18} />
                <motion.circle cx={cx} cy={cy} r={4.5} fill={color} className="stroke-background" strokeWidth={2} />
              </>
            )}
            {range && (
              <circle cx={xAt(anchor!)} cy={yAt(data[anchor!].value)} r={3.5} className="fill-background" stroke={color} strokeWidth={2} />
            )}
          </svg>
        )}
        <span className="sr-only" aria-live="polite">
          {hover !== null ? live : ""}
        </span>
      </div>
    </div>
  );
}

/** Keeps the reveal clip in pixels as the draw progress runs 0 → 1. */
function ClipWidth({ draw, width, id }: { draw: ReturnType<typeof useMotionValue<number>>; width: number; id: string }) {
  React.useEffect(() => {
    const rect = document.querySelector<SVGRectElement>(`#${CSS.escape(id)} rect`);
    if (!rect) return;
    const set = (v: number) => rect.setAttribute("width", String(v * width + 8));
    set(draw.get());
    return draw.on("change", set);
  }, [draw, width, id]);
  return null;
}

export { ScrubChart };
export type { Point as ScrubChartPoint };
