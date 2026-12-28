"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type LineSeries = { id: string; label: string; values: number[]; color?: string; dashed?: boolean };

const PALETTE = ["oklch(0.62 0.17 265)", "oklch(0.7 0.15 165)", "oklch(0.75 0.14 70)", "oklch(0.65 0.19 20)"];

function smooth(pts: [number, number][]) {
  if (!pts.length) return "";
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}
const nice = (max: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(max || 1)));
  return Math.ceil(max / p / 2) * p * 2 || 1;
};

/**
 * A line chart with a brush. Hover to read every series at one point; drag
 * across the plot to zoom into that range, and double click (or press
 * Reset) to zoom back out. Lines redraw and axes re-scale on springs.
 */
function LineChart({
  series,
  labels,
  height = 280,
  format = (n) => n.toLocaleString("en-US"),
  className,
}: {
  series: LineSeries[];
  labels: string[];
  height?: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(640);
  const [range, setRange] = React.useState<[number, number]>([0, labels.length - 1]);
  const [hover, setHover] = React.useState<number | null>(null);
  const [brush, setBrush] = React.useState<[number, number] | null>(null);
  const clipId = `kinema-line-${React.useId().replace(/:/g, "")}`;
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  React.useEffect(() => setRange([0, labels.length - 1]), [labels.length]);

  const left = 40;
  const W = Math.max(100, width - left - 8);
  const H = height - 28;
  const [a, b] = range;
  const span = Math.max(1, b - a);
  const visMax = nice(Math.max(...series.flatMap((s) => s.values.slice(a, b + 1)), 1) * 1.05);
  const x = (i: number) => left + ((i - a) / span) * W;
  const y = (v: number) => 8 + H - (v / visMax) * H;
  const idxAt = (px: number) => Math.max(a, Math.min(b, Math.round(a + ((px - left) / W) * span)));
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.5, bounce: 0 };
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * visMax);

  return (
    <div data-slot="line-chart" className={cn("w-full", className)}>
      <div className="mb-2 flex min-h-6 items-center gap-3 text-xs">
        {series.map((s, i) => (
          <span key={s.id} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-0.5 w-3 rounded-full" style={{ background: s.color ?? PALETTE[i % PALETTE.length] }} />
            {s.label}
          </span>
        ))}
        <AnimatePresence>
          {(a !== 0 || b !== labels.length - 1) && (
            <motion.button initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} type="button" onClick={() => setRange([0, labels.length - 1])} className="ml-auto rounded-md border px-2 py-0.5 font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50">
              Reset zoom
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <div
        ref={ref}
        className="relative cursor-crosshair touch-pan-y select-none"
        onPointerMove={(e) => {
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
          setHover(idxAt(px));
          if (brush) setBrush([brush[0], idxAt(px)]);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "touch") return;
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
          setBrush([idxAt(px), idxAt(px)]);
        }}
        onPointerUp={() => {
          if (brush && Math.abs(brush[1] - brush[0]) >= 2) setRange([Math.min(...brush), Math.max(...brush)]);
          setBrush(null);
        }}
        onPointerLeave={() => (setHover(null), setBrush(null))}
        onDoubleClick={() => setRange([0, labels.length - 1])}
      >
        <svg width={width} height={height} className="overflow-hidden" role="img" aria-label={`Line chart, ${labels[a]} to ${labels[b]}`}>
          <defs>
            <clipPath id={clipId}>
              <rect x={left} y={0} width={W} height={height} />
            </clipPath>
          </defs>
          {ticks.map((t) => (
            <motion.g key={t} initial={false} animate={{ y: y(t) }} transition={spring}>
              <line x1={left} x2={left + W} className="stroke-border" strokeDasharray="2 4" />
              <text x={left - 8} dy="0.35em" textAnchor="end" className="fill-muted-foreground text-[10px] tabular-nums">
                {format(Math.round(t))}
              </text>
            </motion.g>
          ))}
          <g clipPath={`url(#${clipId})`}>
            {brush && <rect x={Math.min(x(brush[0]), x(brush[1]))} width={Math.abs(x(brush[1]) - x(brush[0]))} y={8} height={H} className="fill-ring/10 stroke-ring/40" />}
            {series.map((s, si) => {
              const color = s.color ?? PALETTE[si % PALETTE.length];
              const d = smooth(s.values.map((v, i) => [x(i), y(v)]));
              return (
                <motion.path
                  key={s.id}
                  initial={reduce ? false : { pathLength: 0, d }}
                  animate={{ pathLength: 1, d }}
                  transition={{ pathLength: { duration: 1, delay: si * 0.15, ease: [0.22, 1, 0.36, 1] }, d: spring }}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  strokeDasharray={s.dashed ? "5 5" : undefined}
                />
              );
            })}
          </g>
          {hover !== null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={8} y2={8 + H} className="stroke-foreground/30" />
              {series.map((s, si) => (
                <motion.circle key={s.id} r={4.5} cx={x(hover)} initial={false} animate={{ cy: y(s.values[hover] ?? 0) }} transition={{ type: "spring", visualDuration: 0.2, bounce: 0.3 }} fill="var(--background)" stroke={s.color ?? PALETTE[si % PALETTE.length]} strokeWidth={2.5} />
              ))}
            </>
          )}
          {labels.map((l, i) =>
            i >= a && i <= b && (span <= 10 || (i - a) % Math.ceil(span / 7) === 0) ? (
              <text key={i} x={x(i)} y={height - 4} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                {l}
              </text>
            ) : null
          )}
        </svg>
        {hover !== null && !brush && (
          <div role="status" className="pointer-events-none absolute top-0 z-10 min-w-32 rounded-lg border bg-popover px-2.5 py-2 text-xs shadow-md" style={x(hover) > width / 2 ? { right: width - x(hover) + 12 } : { left: x(hover) + 12 }}>
            <div className="mb-1 font-medium">{labels[hover]}</div>
            {series.map((s, si) => (
              <div key={s.id} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: s.color ?? PALETTE[si % PALETTE.length] }} />
                <span className="flex-1 text-muted-foreground">{s.label}</span>
                <span className="tabular-nums">{format(s.values[hover] ?? 0)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">Drag across the chart to zoom in.</p>
    </div>
  );
}

export { LineChart };
export type { LineSeries };
