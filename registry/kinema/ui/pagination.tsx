"use client";

import * as React from "react";
import { LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

/** Page numbers to show, with "…" gaps. Always shows first, last and neighbours. */
export function pageRange(page: number, total: number, siblings = 1): (number | "…")[] {
  const size = siblings * 2 + 5;
  if (total <= size) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, total - 1);
  const out: (number | "…")[] = [1];
  if (left > 2) out.push("…");
  else for (let i = 2; i < left; i++) out.push(i);
  for (let i = left; i <= right; i++) out.push(i);
  if (right < total - 1) out.push("…");
  else for (let i = right + 1; i < total; i++) out.push(i);
  out.push(total);
  // Keep the list a steady length so the control doesn't jump around.
  while (out.length < size) {
    const gap = out.indexOf("…");
    if (gap === -1) break;
    const before = out[gap - 1] as number;
    const after = out[gap + 1] as number;
    if (after - before > 2) out.splice(gap, 0, page < total / 2 ? before + 1 : after - 1);
    else out.splice(gap, 1, before + 1);
  }
  return out;
}

/** Page navigation where the current-page marker glides between numbers. */
export function Pagination({
  total,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  siblings = 1,
  className,
}: {
  total: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  siblings?: number;
  className?: string;
}) {
  const spring = useSprings();
  const [page, setPage] = useControllableState({ value: pageProp, defaultValue: defaultPage, onChange: onPageChange });
  const id = React.useId();
  const btn =
    "relative inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-sm font-medium tabular-nums outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav data-slot="pagination" aria-label="Pagination" className={cn("flex flex-wrap items-center justify-center gap-1", className)}>
      <button type="button" className={cn(btn, "gap-1 hover:bg-accent")} disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page">
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <LayoutGroup id={id}>
        {pageRange(page, total, siblings).map((p, i) =>
          p === "…" ? (
            <span key={`gap${i}`} aria-hidden="true" className="inline-flex h-9 w-9 items-center justify-center text-muted-foreground">…</span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              onClick={() => setPage(p)}
              className={cn(btn, "z-0", p === page ? "text-primary-foreground" : "hover:bg-accent")}
            >
              {p === page && <motion.span layoutId="kinema-page" transition={spring.glide} className="absolute inset-0 -z-10 rounded-md bg-primary" />}
              {p}
            </button>
          )
        )}
      </LayoutGroup>
      <button type="button" className={cn(btn, "gap-1 hover:bg-accent")} disabled={page >= total} onClick={() => setPage(page + 1)} aria-label="Next page">
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </nav>
  );
}
