"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Source = { id: string; title: string; url: string; site: string; snippet: string; color?: string };

const SourcesContext = React.createContext<{ sources: Source[]; open: string | null; setOpen: (id: string | null) => void }>({ sources: [], open: null, setOpen: () => {} });

/**
 * Inline citations for AI answers. Wrap the answer in `CitationProvider`, drop
 * `<Cite id>` chips anywhere, and hovering or focusing one opens a source card
 * with the site, title and quoted snippet. Chips number themselves in order.
 */
function CitationProvider({ sources, children, className }: { sources: Source[]; children: React.ReactNode; className?: string }) {
  const [open, setOpen] = React.useState<string | null>(null);
  return (
    <SourcesContext.Provider value={{ sources, open, setOpen }}>
      <div data-slot="citation-provider" className={cn("relative", className)}>{children}</div>
    </SourcesContext.Provider>
  );
}

function Cite({ id }: { id: string }) {
  const reduce = useReducedMotion();
  const { sources, open, setOpen } = React.useContext(SourcesContext);
  const n = sources.findIndex((s) => s.id === id);
  const s = sources[n];
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const tip = React.useId();
  if (!s) return null;
  const show = () => { clearTimeout(timer.current); setOpen(id); };
  const hide = () => { timer.current = setTimeout(() => setOpen(null), 120); };
  const isOpen = open === id;
  const host = s.site.charAt(0).toUpperCase();

  return (
    <span className="relative inline-block align-baseline" onPointerEnter={show} onPointerLeave={hide}>
      <a
        href={s.url}
        target="_blank"
        rel="noreferrer"
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
        aria-describedby={isOpen ? tip : undefined}
        className={cn("mx-0.5 inline-grid h-[1.3em] min-w-[1.3em] place-items-center rounded-md px-1 align-[0.1em] text-[0.7em] font-semibold tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", isOpen ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-primary/15 hover:text-foreground")}
      >
        {n + 1}
      </a>
      <AnimatePresence>
        {isOpen && (
          <motion.span
            id={tip}
            role="tooltip"
            initial={reduce ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.25, bounce: 0.2 }}
            className="absolute bottom-full left-1/2 z-50 mb-2 block w-72 -translate-x-1/2 origin-bottom rounded-xl border bg-popover p-3 text-left text-sm leading-normal text-popover-foreground shadow-xl"
            onPointerEnter={show}
            onPointerLeave={hide}
          >
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="grid size-5 place-items-center rounded text-[10px] font-bold text-white" style={{ background: s.color ?? "oklch(0.55 0.15 260)" }}>{host}</span>
              {s.site}
              <ExternalLink className="ml-auto size-3" />
            </span>
            <span className="mt-1.5 block font-medium">{s.title}</span>
            <span className="mt-1 line-clamp-3 block text-xs text-muted-foreground">“{s.snippet}”</span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/** The numbered list of sources, usually under the answer. */
function SourceList({ className }: { className?: string }) {
  const { sources, open, setOpen } = React.useContext(SourcesContext);
  return (
    <ol className={cn("flex flex-wrap gap-2", className)} aria-label="Sources">
      {sources.map((s, i) => (
        <li key={s.id}>
          <a href={s.url} target="_blank" rel="noreferrer" onPointerEnter={() => setOpen(s.id)} onPointerLeave={() => setOpen(null)} className={cn("flex max-w-52 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", open === s.id ? "border-primary bg-primary/5" : "hover:bg-accent")}>
            <span className="font-semibold tabular-nums">{i + 1}</span>
            <span className="truncate">{s.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export { CitationProvider, Cite, SourceList };
