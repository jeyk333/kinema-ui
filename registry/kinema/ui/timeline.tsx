"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type TimelineItem = { id: string; date: string; title: string; body?: React.ReactNode; tag?: string; tone?: "new" | "fix" | "improve" | "default" };

const TONE = { new: "bg-emerald-500", fix: "bg-amber-500", improve: "bg-blue-500", default: "bg-muted-foreground" };

/**
 * A vertical timeline for changelogs and histories. Dots pop and entries
 * slide in as they enter the view, long entries fold open, and tags colour
 * the dot.
 */
function Timeline({ items, collapsible = true, className }: { items: TimelineItem[]; collapsible?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState<Set<string>>(new Set(items.slice(0, 1).map((i) => i.id)));
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.15 };
  return (
    <ol data-slot="timeline" className={cn("relative grid gap-8 border-l pl-8", className)}>
      {items.map((it, i) => {
        const isOpen = !collapsible || open.has(it.id);
        return (
          <motion.li key={it.id} className="relative" initial={reduce ? false : { opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ ...spring, delay: reduce ? 0 : Math.min(i, 4) * 0.05 }}>
            <motion.span aria-hidden="true" className={cn("absolute -left-[39px] top-1.5 size-3.5 rounded-full border-[3px] border-background", TONE[it.tone ?? "default"])} initial={reduce ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", bounce: 0.6, delay: reduce ? 0 : 0.1 }} />
            <time className="text-xs text-muted-foreground">{it.date}</time>
            <div className="mt-1 flex items-center gap-2">
              <h3 className="font-semibold">{it.title}</h3>
              {it.tag && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">{it.tag}</span>}
            </div>
            {it.body && collapsible && (
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen((s) => { const n = new Set(s); n.has(it.id) ? n.delete(it.id) : n.add(it.id); return n; })} className="mt-1 flex items-center gap-1 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                {isOpen ? "Hide details" : "Show details"}<ChevronDown className={cn("size-3 transition-transform", isOpen && "rotate-180")} />
              </button>
            )}
            <AnimatePresence initial={false}>
              {it.body && isOpen && (
                <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
                  <div className="pt-2 text-sm text-muted-foreground">{it.body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ol>
  );
}

export { Timeline };
