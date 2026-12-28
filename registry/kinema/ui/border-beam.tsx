"use client";

import * as React from "react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A card whose border has a beam of light travelling around it. Pure CSS (a
 * rotating conic gradient masked to the border), so it's cheap. Use one per
 * screen, on the thing you most want noticed.
 */
function BorderBeam({ children, duration = 6, colors = ["#6366f1", "#ec4899", "#f59e0b"], width = 1.5, radius = 20, className }: { children: React.ReactNode; duration?: number; colors?: string[]; width?: number; radius?: number; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div data-slot="border-beam" className={cn("relative isolate", className)} style={{ borderRadius: radius }}>
      <style>{`@property --kb-angle-${id}{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes kb-spin-${id}{to{--kb-angle-${id}:360deg}}`}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          borderRadius: radius,
          padding: width,
          background: reduce ? `linear-gradient(135deg, ${colors.join(", ")})` : `conic-gradient(from var(--kb-angle-${id}), transparent 0 70%, ${colors.join(", ")}, transparent)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          animation: reduce ? undefined : `kb-spin-${id} ${duration}s linear infinite`,
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 border" style={{ borderRadius: radius }} />
      {children}
    </div>
  );
}

export { BorderBeam };
