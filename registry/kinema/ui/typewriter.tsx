"use client";

import * as React from "react";
import { useInView } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Types out phrases one character at a time with a blinking caret, pauses,
 * backspaces and moves to the next. Human-like timing: a little random, with
 * longer pauses after punctuation. Starts when scrolled into view.
 */
function Typewriter({ phrases, speed = 55, pause = 1400, loop = true, className }: { phrases: string[]; speed?: number; pause?: number; loop?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const [text, setText] = React.useState("");
  const [idx, setIdx] = React.useState(0);
  const [deleting, setDeleting] = React.useState(false);
  const seed = React.useRef(3);
  const jitter = () => { seed.current = (seed.current * 9301 + 49297) % 233280; return seed.current / 233280; };

  React.useEffect(() => {
    if (!seen || reduce) return;
    const full = phrases[idx];
    let t: ReturnType<typeof setTimeout>;
    if (!deleting && text === full) {
      if (!loop && idx === phrases.length - 1) return;
      t = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && text === "") {
      setDeleting(false);
      setIdx((i) => (i + 1) % phrases.length);
    } else {
      const ch = full[text.length - 1];
      const delay = deleting ? speed * 0.45 : speed * (0.6 + jitter() * 0.8) + (/[.,!?]/.test(ch ?? "") ? 250 : 0);
      t = setTimeout(() => setText(deleting ? full.slice(0, text.length - 1) : full.slice(0, text.length + 1)), delay);
    }
    return () => { clearTimeout(t); };
  }, [text, deleting, idx, seen, reduce, phrases, speed, pause, loop]);

  return (
    <span ref={ref} data-slot="typewriter" className={cn("inline", className)}>
      <span className="sr-only">{phrases[reduce ? 0 : idx]}</span>
      <span aria-hidden="true">{reduce ? phrases[0] : text}</span>
      <span aria-hidden="true" className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] animate-[kinema-caret_1s_steps(1)_infinite] bg-current" />
      <style>{"@keyframes kinema-caret{50%{opacity:0}}"}</style>
    </span>
  );
}

export { Typewriter };
