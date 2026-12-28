"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Rotates through words, morphing letter by letter: letters both words share
 * slide to their new place, the rest blur out and in. The width animates so
 * the sentence around it reflows smoothly. Pauses on hover and when hidden.
 */
function TextMorph({
  words,
  interval = 2200,
  className,
  pauseOnHover = true,
}: {
  words: string[];
  /** ms each word stays. */
  interval?: number;
  className?: string;
  pauseOnHover?: boolean;
}) {
  const reduce = useReducedMotion();
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const id = React.useId();

  React.useEffect(() => {
    if (paused || words.length < 2) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") setI((n) => (n + 1) % words.length);
    }, interval);
    return () => clearInterval(t);
  }, [paused, interval, words.length]);

  const word = words[i] ?? "";
  // Give each letter a key by letter and how many times it has appeared so
  // far, so shared letters keep their identity from one word to the next.
  const letters = React.useMemo(() => {
    const seen: Record<string, number> = {};
    return [...word].map((ch) => {
      const k = ch.toLowerCase();
      seen[k] = (seen[k] ?? 0) + 1;
      return { ch, key: `${k}${seen[k]}` };
    });
  }, [word]);

  return (
    <span
      data-slot="text-morph"
      className={cn("relative inline-flex whitespace-pre", className)}
      onPointerEnter={() => pauseOnHover && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <span className="sr-only" aria-live="polite">
        {word}
      </span>
      <motion.span aria-hidden="true" layout={!reduce} className="inline-flex" transition={{ type: "spring", visualDuration: 0.45, bounce: 0.15 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map((l) => (
            <motion.span
              key={l.key}
              layoutId={reduce ? undefined : `${id}-${l.key}`}
              className="inline-block"
              initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)", y: "0.25em" }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(6px)", y: "-0.25em" }}
              transition={{ type: "spring", visualDuration: 0.45, bounce: 0.15 }}
            >
              {l.ch === " " ? "\u00a0" : l.ch}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.span>
    </span>
  );
}

export { TextMorph };
