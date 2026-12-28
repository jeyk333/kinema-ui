"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Text with a band of light that sweeps across it every few seconds, for
 * badges, announcements and "new" labels. Pure CSS; still with Reduce Motion.
 */
function ShinyText({ children, speed = 3, className }: { children: React.ReactNode; /** Seconds per sweep. */ speed?: number; className?: string }) {
  return (
    <span data-slot="shiny-text" className={cn("inline-block bg-[linear-gradient(110deg,currentColor_40%,color-mix(in_oklch,currentColor_35%,transparent)_50%,currentColor_60%)] bg-[length:250%_100%] bg-clip-text motion-safe:animate-[kinema-shine_var(--s)_linear_infinite] [-webkit-text-fill-color:transparent]", className)} style={{ ["--s" as string]: `${speed}s`, color: "inherit" }}>
      <style>{"@keyframes kinema-shine{from{background-position:100% 0}to{background-position:-150% 0}}"}</style>
      {children}
    </span>
  );
}

export { ShinyText };
