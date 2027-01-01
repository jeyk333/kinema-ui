"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Source = { id: string; title: string; site: string; snippet?: string; href?: string };

/** A steady colour per site name, so the same source always gets the same badge. */
const hue = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);

/**
 * The sources behind an AI answer. Cards deal in one after another, the one
 * you point at lifts and opens its snippet, and the rest tuck behind a
 * "+N" card until you ask for them.
 */
function SourceCards({ sources, max = 3, label = "Sources", className }: { sources: Source[]; max?: number; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [all, setAll] = React.useState(false);
  const [open, setOpen] = React.useState<string | null>(null);
  const shown = all ? sources : sources.slice(0, max);
  const rest = sources.length - shown.length;
  return (
    <section data-slot="source-cards" aria-label={label} className={cn("w-full", className)}>
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        {label} <span className="tabular-nums">{sources.length}</span>
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        <AnimatePresence initial={!reduce} mode="popLayout">
          {shown.map((s, i) => {
            const Tag = s.href ? "a" : "div";
            return (
              <motion.li
                key={s.id}
                layout={!reduce}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, rotate: i % 2 ? 2 : -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ type: "spring", visualDuration: 0.4, bounce: 0.25, delay: reduce ? 0 : Math.min(i, 5) * 0.06 }}
                whileHover={reduce ? undefined : { y: -3 }}
              >
                <Tag
                  {...(s.href ? { href: s.href, target: "_blank", rel: "noreferrer" } : { tabIndex: 0 })}
                  onMouseEnter={() => setOpen(s.id)}
                  onMouseLeave={() => setOpen(null)}
                  onFocus={() => setOpen(s.id)}
                  onBlur={() => setOpen(null)}
                  className="block h-full rounded-xl border bg-card p-3 text-left outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-md text-[10px] font-semibold text-white" style={{ background: `oklch(0.55 0.13 ${hue(s.site)})` }}>
                      {s.site.charAt(0).toUpperCase()}
                    </span>
                    <span className="truncate">{s.site}</span>
                    <span className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-medium tabular-nums text-foreground">{sources.indexOf(s) + 1}</span>
                  </span>
                  <span className="mt-1.5 line-clamp-2 block text-sm font-medium">{s.title}</span>
                  <AnimatePresence initial={false}>
                    {s.snippet && open === s.id && (
                      <motion.span
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}
                        className="block overflow-hidden text-xs leading-5 text-muted-foreground"
                      >
                        <span className="block pt-1.5">{s.snippet}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Tag>
              </motion.li>
            );
          })}
          {rest > 0 && (
            <motion.li key="more" layout={!reduce} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button
                type="button"
                onClick={() => setAll(true)}
                className="grid h-full min-h-16 w-full place-items-center rounded-xl border border-dashed text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                +{rest} more
              </button>
            </motion.li>
          )}
        </AnimatePresence>
      </ul>
      {all && sources.length > max && (
        <button type="button" onClick={() => setAll(false)} className="mt-2 rounded-md px-1 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
          Show fewer
        </button>
      )}
    </section>
  );
}

export { SourceCards };
export type { Source };
