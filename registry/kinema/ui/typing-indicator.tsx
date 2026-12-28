"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Typer = { id: string; name: string; color?: string };

/**
 * "Maya is typing…", done with care. A bubble with three bouncing dots grows
 * in when someone starts, avatars stack for several people, and the text
 * reads naturally ("Maya and 2 others are typing").
 */
function TypingIndicator({ typers, variant = "bubble", className }: { typers: Typer[]; variant?: "bubble" | "inline"; className?: string }) {
  const reduce = useReducedMotion();
  const text =
    typers.length === 0 ? "" : typers.length === 1 ? `${typers[0].name} is typing` : typers.length === 2 ? `${typers[0].name} and ${typers[1].name} are typing` : `${typers[0].name} and ${typers.length - 1} others are typing`;
  const dots = (
    <span className="flex items-center gap-[3px]" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="size-1.5 rounded-full bg-current" animate={reduce ? { opacity: [0.3, 1, 0.3] } : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }} />
      ))}
    </span>
  );
  return (
    <div data-slot="typing-indicator" role="status" aria-live="polite" className={cn("min-h-9", className)}>
      <AnimatePresence>
        {typers.length > 0 && (
          <motion.div key="t" className="flex items-center gap-2" initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 8 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.35 }} style={{ transformOrigin: "left bottom" }}>
            <span className="flex -space-x-2">
              <AnimatePresence initial={false}>
                {typers.slice(0, 3).map((t) => (
                  <motion.span key={t.id} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grid size-7 place-items-center rounded-full border-2 border-background text-[10px] font-semibold text-white" style={{ background: t.color ?? "var(--muted-foreground)" }} aria-hidden="true">{t.name[0]}</motion.span>
                ))}
              </AnimatePresence>
            </span>
            {variant === "bubble" ? (
              <span className="flex h-8 items-center rounded-2xl rounded-bl-sm bg-muted px-3 text-muted-foreground">{dots}</span>
            ) : (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">{dots}</span>
            )}
            <span className={cn("text-xs text-muted-foreground", variant === "bubble" && "sr-only sm:not-sr-only")}>{text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { TypingIndicator };
export type { Typer };
