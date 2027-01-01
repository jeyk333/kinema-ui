"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { CornerDownRight } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Follow-up questions under an AI answer. They arrive one after another,
 * each nudges its arrow when you point at it, and the one you pick stays
 * while the others fold away, so the thread reads cleanly afterwards.
 */
function SuggestedReplies({ suggestions, onPick, label = "Ask a follow-up", className }: { suggestions: string[]; onPick: (text: string) => void; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [picked, setPicked] = React.useState<string | null>(null);
  const key = suggestions.join("|");
  React.useEffect(() => {
    setPicked(null);
  }, [key]);
  const shown = picked ? suggestions.filter((s) => s === picked) : suggestions;
  return (
    <div data-slot="suggested-replies" className={cn("w-full max-w-md", className)}>
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      <ul className="grid">
        <AnimatePresence initial={!reduce} mode="popLayout">
          {shown.map((s, i) => (
            <motion.li
              key={s}
              layout={!reduce}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15, delay: reduce || picked ? 0 : i * 0.07 }}
              className="overflow-hidden border-b last:border-b-0"
            >
              <button
                type="button"
                disabled={!!picked}
                onClick={() => {
                  setPicked(s);
                  onPick(s);
                }}
                className={cn(
                  "group flex w-full items-center gap-2.5 rounded-md px-1 py-2.5 text-left text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  picked ? "font-medium" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <CornerDownRight aria-hidden="true" className={cn("size-4 shrink-0 transition-transform duration-200", picked ? "text-primary" : "group-hover:translate-x-1")} />
                <span className="min-w-0 flex-1">{s}</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export { SuggestedReplies };
