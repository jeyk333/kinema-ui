"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * One word in a headline that cycles through options ("Build faster /
 * smarter / together"). The box resizes to each word on a spring so the rest
 * of the line never jumps. Pauses when the tab is hidden.
 */
function WordRotate({ words, interval = 2200, effect = "slide", className }: { words: string[]; interval?: number; effect?: "slide" | "blur" | "flip"; className?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % words.length); }, interval);
    return () => { clearInterval(t); };
  }, [words.length, interval, reduce]);
  const variants = {
    slide: { initial: { y: "70%", opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: "-70%", opacity: 0 } },
    blur: { initial: { opacity: 0, filter: "blur(8px)", scale: 0.95 }, animate: { opacity: 1, filter: "blur(0px)", scale: 1 }, exit: { opacity: 0, filter: "blur(8px)", scale: 1.05 } },
    flip: { initial: { rotateX: -90, opacity: 0 }, animate: { rotateX: 0, opacity: 1 }, exit: { rotateX: 90, opacity: 0 } },
  }[effect];
  return (
    <span data-slot="word-rotate" className={cn("relative inline-flex align-bottom [perspective:600px]", className)}>
      <span className="sr-only">{words.join(", ")}</span>
      <motion.span layout className="relative inline-flex overflow-hidden" transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }} aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={words[i]} {...variants} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.15 }} className="inline-block whitespace-nowrap">{words[i]}</motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}

export { WordRotate };
