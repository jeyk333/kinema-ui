"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const BITS = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

/**
 * Copies text. The icon morphs into a tick, a ring of sparks bursts out and
 * the label rolls to "Copied". Works as an icon button or with a label.
 */
function CopyButton({ text, label, copiedLabel = "Copied", variant = "outline", className }: { text: string | (() => string); label?: string; copiedLabel?: string; variant?: "outline" | "ghost" | "solid"; className?: string }) {
  const reduce = useReducedMotion();
  const [done, setDone] = React.useState(0);
  React.useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(0), 1600);
    return () => { clearTimeout(t); };
  }, [done]);
  const copy = async () => {
    const v = typeof text === "function" ? text() : text;
    try { await navigator.clipboard.writeText(v); } catch { /* clipboard blocked: still show feedback */ }
    setDone((d) => d + 1);
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.4 };
  const copied = done > 0;

  return (
    <button
      type="button"
      data-slot="copy-button"
      onClick={copy}
      aria-label={label ? undefined : copied ? copiedLabel : "Copy"}
      className={cn(
        "relative inline-flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        label ? "px-3" : "w-9",
        variant === "outline" && "border bg-background hover:bg-accent",
        variant === "ghost" && "hover:bg-accent",
        variant === "solid" && "bg-primary text-primary-foreground hover:bg-primary/90",
        className
      )}
    >
      <span className="relative grid size-4 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {copied ? (
            <motion.span key="ok" initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={spring} className="text-emerald-500"><Check className="size-4" strokeWidth={3} /></motion.span>
          ) : (
            <motion.span key="copy" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}><Copy className="size-4" /></motion.span>
          )}
        </AnimatePresence>
        {!reduce && copied && (
          <span key={done} aria-hidden="true" className="pointer-events-none absolute inset-0">
            {BITS.map((a, i) => (
              <motion.span key={i} className="absolute left-1/2 top-1/2 size-1 rounded-full bg-emerald-500" initial={{ x: -2, y: -2, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * 16 - 2, y: Math.sin(a) * 16 - 2, opacity: 0, scale: 0.3 }} transition={{ duration: 0.5, ease: "easeOut" }} />
            ))}
          </span>
        )}
      </span>
      {label && (
        <span className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={copied ? "c" : "l"} initial={reduce ? false : { y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={spring}>{copied ? copiedLabel : label}</motion.span>
          </AnimatePresence>
        </span>
      )}
      <span className="sr-only" aria-live="polite">{copied ? copiedLabel : ""}</span>
    </button>
  );
}

export { CopyButton };
