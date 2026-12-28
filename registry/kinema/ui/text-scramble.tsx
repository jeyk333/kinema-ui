"use client";

import * as React from "react";
import { useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/";

/**
 * Text that decodes itself. Letters churn through random glyphs and lock in
 * left to right, on view, on hover, or whenever `text` changes. The final
 * text is always what screen readers get.
 */
function TextScramble({ text, trigger = "view", speed = 1, as: Tag = "span", className }: { text: string; trigger?: "view" | "hover" | "change"; /** Higher is faster. */ speed?: number; as?: "span" | "h1" | "h2" | "h3" | "p"; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, margin: "-30px" });
  const [out, setOut] = React.useState(text);
  const raf = React.useRef(0);
  const run = React.useCallback(() => {
    if (reduce) return setOut(text);
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const per = 35 / speed;
    const tick = (now: number) => {
      const t = now - start;
      let done = true;
      const s = text.split("").map((ch, i) => {
        if (ch === " ") return " ";
        const lockAt = i * per + 220 / speed;
        if (t >= lockAt) return ch;
        done = false;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join("");
      setOut(s);
      if (!done) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, speed, reduce]);
  React.useEffect(() => {
    if (trigger === "view" && seen) run();
    if (trigger === "change") run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, text]);
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <Tag ref={ref as never} data-slot="text-scramble" onPointerEnter={trigger === "hover" ? run : undefined} onFocus={trigger === "hover" ? run : undefined} className={cn("inline-block font-mono tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{out}</span>
    </Tag>
  );
}

export { TextScramble };
