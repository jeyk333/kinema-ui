"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Splits text into words with their trailing space, keeping line breaks. */
const tokenize = (s: string) => s.match(/\S+\s*|\s+/g) ?? [];

/**
 * Text that arrives like an AI reply: each new word blurs and rises in while a
 * caret leads the way. Pass a growing `text` from your stream and only the new
 * words animate, so re-renders never replay what's already there.
 * Use `useTypewriter` to simulate a stream from a finished string.
 */
function StreamingText({
  text,
  streaming = false,
  effect = "blur",
  caret = true,
  className,
}: {
  text: string;
  /** Shows the caret and marks the region busy for screen readers. */
  streaming?: boolean;
  effect?: "blur" | "fade" | "rise" | "none";
  caret?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const tokens = tokenize(text);
  // Words already shown keep their key, so React leaves them alone.
  const seen = React.useRef(0);
  const firstNew = seen.current;
  React.useEffect(() => {
    seen.current = tokens.length;
  });
  if (tokens.length < seen.current) seen.current = 0; // text was reset

  const from =
    reduce || effect === "none"
      ? false
      : effect === "fade"
        ? { opacity: 0 }
        : effect === "rise"
          ? { opacity: 0, y: "0.35em" }
          : { opacity: 0, filter: "blur(6px)", y: "0.15em" };

  return (
    <p data-slot="streaming-text" aria-busy={streaming || undefined} aria-live="polite" className={cn("leading-relaxed whitespace-pre-wrap", className)}>
      {tokens.map((t, i) => (
        <motion.span
          key={i}
          initial={i >= firstNew ? from : false}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1], delay: i >= firstNew ? Math.min(i - firstNew, 6) * 0.025 : 0 }}
          className="inline"
        >
          {t}
        </motion.span>
      ))}
      {caret && streaming && (
        <motion.span
          aria-hidden="true"
          data-slot="streaming-text-caret"
          layout
          className="ml-0.5 inline-block h-[1.05em] w-[0.5em] translate-y-[0.15em] rounded-[2px] bg-foreground/80"
          animate={reduce ? undefined : { opacity: [1, 0.25, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />
      )}
    </p>
  );
}

/**
 * Reveals `full` a few characters at a time, like a model streaming tokens.
 * Returns the visible text and whether it's still going. Change `full` or
 * `runKey` to start again.
 */
function useTypewriter(full: string, { speed = 40, runKey }: { speed?: number; runKey?: unknown } = {}) {
  const [count, setCount] = React.useState(0);
  React.useEffect(() => {
    setCount(0);
    let n = 0;
    const id = setInterval(() => {
      // Uneven chunk sizes read more like real token streams.
      n = Math.min(full.length, n + 2 + Math.floor(Math.random() * 6));
      setCount(n);
      if (n >= full.length) clearInterval(id);
    }, 1000 / speed);
    return () => clearInterval(id);
  }, [full, speed, runKey]);
  return { text: full.slice(0, count), done: count >= full.length };
}

export { StreamingText, useTypewriter };
