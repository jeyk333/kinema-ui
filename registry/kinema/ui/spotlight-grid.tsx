"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * A grid of cards lit by one moving light. As the pointer moves over the
 * grid, a glow follows it inside each card and along their borders, so
 * neighbours catch the edge of the light too. Pure CSS variables, no
 * re-renders while moving.
 */
function SpotlightGrid({
  children,
  color = "var(--ring)",
  radius = 320,
  className,
}: {
  children: React.ReactNode;
  color?: string;
  /** Size of the light in px. */
  radius?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    for (const card of el.querySelectorAll<HTMLElement>("[data-slot=spotlight-card]")) {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sx", `${e.clientX - r.left}px`);
      card.style.setProperty("--sy", `${e.clientY - r.top}px`);
    }
  };
  return (
    <div
      ref={ref}
      data-slot="spotlight-grid"
      onPointerMove={onMove}
      className={cn("group/spot grid gap-3", className)}
      style={{ "--spot-color": color, "--spot-r": `${radius}px` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

function SpotlightCard({ children, className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="spotlight-card"
      className={cn("relative overflow-hidden rounded-xl bg-border p-px", className)}
      style={{ "--sx": "-999px", "--sy": "-999px" } as React.CSSProperties}
      {...props}
    >
      {/* Border light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{ background: "radial-gradient(var(--spot-r) circle at var(--sx) var(--sy), var(--spot-color), transparent 40%)" }}
      />
      <div className="relative h-full rounded-[11px] bg-card">
        {/* Inner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[11px] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
          style={{ background: "radial-gradient(calc(var(--spot-r) * 1.3) circle at var(--sx) var(--sy), color-mix(in oklch, var(--spot-color) 12%, transparent), transparent 45%)" }}
        />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}

export { SpotlightGrid, SpotlightCard };
