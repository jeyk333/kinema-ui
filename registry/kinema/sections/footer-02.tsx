"use client";

import * as React from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/motion";

const COLS = { Product: ["Features", "Pricing", "Changelog", "Roadmap"], Company: ["About", "Careers", "Blog", "Press"], Help: ["Docs", "Status", "Contact", "Security"] };

/** Footer with link columns and a giant wordmark whose letters lift toward the pointer. */
export function Footer02() {
  const reduce = useReducedMotion();
  const [x, setX] = React.useState<number | null>(null);
  const word = "kinema";
  return (
    <footer className="overflow-hidden border-t px-5 pt-16">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <p className="font-semibold">Kinema</p>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">Components that feel alive. Made with care.</p>
        </div>
        {Object.entries(COLS).map(([h, links]) => (
          <nav key={h} aria-label={h}>
            <p className="mb-3 text-sm font-medium">{h}</p>
            <ul className="grid gap-2 text-sm text-muted-foreground">{links.map((l) => <li key={l}><a href="#" className="hover:text-foreground">{l}</a></li>)}</ul>
          </nav>
        ))}
      </div>
      <div aria-hidden="true" className="mx-auto mt-16 flex max-w-6xl justify-center select-none" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setX((e.clientX - r.left) / r.width); }} onPointerLeave={() => setX(null)}>
        {word.split("").map((ch, i) => {
          const center = (i + 0.5) / word.length;
          const near = x === null || reduce ? 0 : Math.max(0, 1 - Math.abs(x - center) * 4);
          return (
            <motion.span key={i} className="text-[22vw] leading-[0.8] font-bold tracking-tighter text-foreground/10 sm:text-[17vw] lg:text-[200px]" animate={{ y: -near * 30, color: near > 0.5 ? "var(--foreground)" : undefined }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.35 }}>
              {ch}
            </motion.span>
          );
        })}
      </div>
      <p className="mx-auto max-w-6xl border-t py-6 text-xs text-muted-foreground">© 2026 Kinema. All rights reserved.</p>
    </footer>
  );
}
