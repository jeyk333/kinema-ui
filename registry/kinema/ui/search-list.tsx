"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SearchItem = { id: string; title: string; subtitle?: string; icon?: React.ReactNode };

/**
 * A filterable list: matches highlight as you type, non-matches fold away
 * while the rest glide into place, and a count updates live. Fuzzy-ish:
 * every word you type must appear somewhere.
 */
function SearchList({ items, placeholder = "Search", onSelect, className }: { items: SearchItem[]; placeholder?: string; onSelect?: (item: SearchItem) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [q, setQ] = React.useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => words.every((w) => `${i.title} ${i.subtitle ?? ""}`.toLowerCase().includes(w)));
  const mark = (s: string) => {
    if (!words.length) return s;
    const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    return s.split(re).map((part, i) => (i % 2 ? <mark key={i} className="rounded bg-amber-300/60 px-0.5 text-inherit dark:bg-amber-400/30">{part}</mark> : part));
  };
  return (
    <div data-slot="search-list" className={cn("grid w-full max-w-sm gap-2", className)}>
      <div className="flex h-10 items-center gap-2 rounded-xl border bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none" />
        <AnimatePresence>{q && <motion.button type="button" aria-label="Clear" onClick={() => setQ("")} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grid size-5 place-items-center rounded-full bg-muted text-muted-foreground"><X className="size-3" /></motion.button>}</AnimatePresence>
      </div>
      <p className="px-1 text-xs text-muted-foreground" aria-live="polite">{shown.length} of {items.length}</p>
      <motion.ul layout className="grid gap-1">
        <AnimatePresence initial={false}>
          {shown.map((i) => (
            <motion.li key={i.id} layout={!reduce} initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}>
              <button type="button" onClick={() => onSelect?.(i)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left outline-none hover:bg-accent focus-visible:bg-accent">
                {i.icon && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted [&_svg]:size-4">{i.icon}</span>}
                <span className="grid min-w-0"><span className="truncate text-sm font-medium">{mark(i.title)}</span>{i.subtitle && <span className="truncate text-xs text-muted-foreground">{mark(i.subtitle)}</span>}</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!shown.length && <p className="py-6 text-center text-sm text-muted-foreground">Nothing matches “{q}”.</p>}
    </div>
  );
}

export { SearchList };
