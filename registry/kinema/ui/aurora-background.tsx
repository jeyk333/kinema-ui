"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Soft northern-lights colour drifting behind your content. Blurred blobs
 * move on long, slow loops; it's a few divs with transforms, so it stays
 * smooth. Children sit on top.
 */
function AuroraBackground({ children, colors = ["oklch(0.7 0.18 280)", "oklch(0.75 0.16 180)", "oklch(0.78 0.15 340)"], intensity = 0.5, className }: { children?: React.ReactNode; colors?: string[]; intensity?: number; className?: string }) {
  const reduce = useReducedMotion();
  const paths = [
    { x: ["-10%", "20%", "-10%"], y: ["-20%", "10%", "-20%"], d: 18 },
    { x: ["40%", "10%", "40%"], y: ["10%", "-15%", "10%"], d: 22 },
    { x: ["10%", "45%", "10%"], y: ["30%", "0%", "30%"], d: 26 },
  ];
  return (
    <div data-slot="aurora-background" className={cn("relative isolate overflow-hidden", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ opacity: intensity }}>
        {colors.map((c, i) => (
          <motion.div
            key={i}
            className="absolute size-[70%] rounded-full blur-3xl"
            style={{ background: `radial-gradient(circle, ${c}, transparent 65%)` }}
            initial={{ x: paths[i % 3].x[0], y: paths[i % 3].y[0] }}
            animate={reduce ? undefined : { x: paths[i % 3].x, y: paths[i % 3].y, scale: [1, 1.15, 1] }}
            transition={{ duration: paths[i % 3].d, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(transparent,var(--background)_85%)]" />
      </div>
      {children}
    </div>
  );
}

export { AuroraBackground };
