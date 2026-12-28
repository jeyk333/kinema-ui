"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Suggestion = { id: string; label: string; prompt: string; icon?: React.ReactNode };

/**
 * Starter prompts for an AI input. Chips wave in, the one you hover lifts,
 * and picking one types its prompt into your field. Shuffle swaps the set
 * with a flip. Use under an empty chat or search.
 */
function PromptChips({ suggestions, perPage = 4, onPick, className }: { suggestions: Suggestion[]; perPage?: number; onPick: (prompt: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [page, setPage] = React.useState(0);
  const pages = Math.max(1, Math.ceil(suggestions.length / perPage));
  const shown = suggestions.slice(page * perPage, page * perPage + perPage);
  return (
    <div data-slot="prompt-chips" className={cn("w-full", className)}>
      <div className="grid gap-2 sm:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((s, i) => (
            <motion.button
              key={`${page}-${s.id}`}
              type="button"
              onClick={() => onPick(s.prompt)}
              initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -70, y: 10 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, rotateX: 70, y: -10, transition: { duration: 0.15 } }}
              transition={{ type: "spring", visualDuration: 0.4, bounce: 0.25, delay: reduce ? 0 : i * 0.05 }}
              whileHover={reduce ? undefined : { y: -2 }}
              className="group flex items-start gap-3 rounded-xl border bg-card p-3 text-left text-sm outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/40 [perspective:600px]"
            >
              {s.icon && <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background [&_svg]:size-4">{s.icon}</span>}
              <span>
                <span className="block font-medium">{s.label}</span>
                <span className="line-clamp-1 text-xs text-muted-foreground">{s.prompt}</span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      {pages > 1 && (
        <button type="button" onClick={() => setPage((p) => (p + 1) % pages)} className="mx-auto mt-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
          <motion.svg key={page} initial={reduce ? false : { rotate: -180 }} animate={{ rotate: 0 }} viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v3h-3" /></motion.svg>
          More ideas
        </button>
      )}
    </div>
  );
}

export { PromptChips };
export type { Suggestion as PromptSuggestion };
