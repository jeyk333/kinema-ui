"use client";

import * as React from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

function Word({ children, range, progress }: { children: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span style={{ opacity, y }} className="inline-block">{children}</motion.span>
    </span>
  );
}

/**
 * A big statement that lights up word by word as you scroll through it, the
 * way product pages tell a story. Screen readers and Reduce Motion get the
 * whole sentence at once.
 */
function TextReveal({ text, offset = ["start 85%", "end 45%"], className }: { text: string; /** Scroll range, as in motion's useScroll. */ offset?: [string, string]; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: offset as never });
  const words = text.split(" ");
  if (reduce) return <p data-slot="text-reveal" className={cn("text-3xl font-semibold leading-tight tracking-tight sm:text-5xl", className)}>{text}</p>;
  return (
    <p ref={ref} data-slot="text-reveal" className={cn("text-3xl font-semibold leading-tight tracking-tight sm:text-5xl", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}
      </span>
    </p>
  );
}

export { TextReveal };
