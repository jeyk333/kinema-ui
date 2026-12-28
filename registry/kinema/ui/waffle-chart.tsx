"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type WaffleItem = { id: string; label: string; value: number; color?: string };

const PALETTE = ["oklch(0.62 0.17 265)", "oklch(0.7 0.15 165)", "oklch(0.75 0.14 70)", "oklch(0.65 0.19 20)", "oklch(0.68 0.13 220)", "oklch(0.6 0.12 310)"];

/**
 * Shares as a grid of 100 squares, so "38%" looks like 38 things. Cells fill
 * in a diagonal wave, and hovering a category lifts its squares while the
 * rest fade back.
 */
function WaffleChart({
  data,
  rows = 10,
  cols = 10,
  rounded = true,
  className,
}: {
  data: WaffleItem[];
  rows?: number;
  cols?: number;
  rounded?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [active, setActive] = React.useState<string | null>(null);
  const cells = rows * cols;
  const sum = data.reduce((a, b) => a + b.value, 0) || 1;

  // Largest remainder, so the squares always add up to exactly `cells`.
  const counts = React.useMemo(() => {
    const raw = data.map((d) => (d.value / sum) * cells);
    const base = raw.map(Math.floor);
    let left = cells - base.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]).forEach(([, i]) => left-- > 0 && base[i]++);
    return base;
  }, [data, sum, cells]);
  const owner = React.useMemo(() => {
    const out: number[] = [];
    counts.forEach((c, i) => out.push(...Array(c).fill(i)));
    return out;
  }, [counts]);

  return (
    <div data-slot="waffle-chart" className={cn("flex flex-col gap-4 sm:flex-row sm:items-center", className)}>
      <div className="grid w-full max-w-64 shrink-0 gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} role="img" aria-label={data.map((d, i) => `${d.label} ${counts[i]}%`).join(", ")}>
        {Array.from({ length: cells }, (_, k) => {
          // Fill column by column, bottom up.
          const col = Math.floor(k / rows);
          const row = rows - 1 - (k % rows);
          const idx = row * cols + col;
          const o = owner[k];
          const d = data[o];
          const on = !active || active === d?.id;
          return (
            <motion.span
              key={idx}
              className={cn("aspect-square", rounded ? "rounded-[3px]" : "")}
              style={{ gridRow: row + 1, gridColumn: col + 1, background: d ? d.color ?? PALETTE[o % PALETTE.length] : "var(--muted)" }}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: on ? 1 : 0.7, opacity: on ? 1 : 0.25 }}
              transition={{ type: "spring", visualDuration: 0.4, bounce: 0.35, delay: reduce ? 0 : (col + (rows - 1 - row)) * 0.018 }}
            />
          );
        })}
      </div>
      <ul className="grid gap-1 text-sm">
        {data.map((d, i) => (
          <li key={d.id}>
            <button
              type="button"
              onPointerEnter={() => setActive(d.id)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(d.id)}
              onBlur={() => setActive(null)}
              className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1 text-left outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring/50", active && active !== d.id && "opacity-50")}
            >
              <span className="size-2.5 rounded-sm" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} />
              <span className="flex-1">{d.label}</span>
              <span className="font-medium tabular-nums">{Math.round((counts[i] / cells) * 100)}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { WaffleChart };
export type { WaffleItem };
