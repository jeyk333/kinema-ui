"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check, Plus, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Facet = { id: string; label: string; options: { value: string; label: string; count?: number }[] };
export type Filters = Record<string, string[]>;

/**
 * Filter chips like a modern issue tracker. Each facet opens a checklist with
 * counts; picked values become chips that pop into the bar, show "+2" when
 * they overflow, and slide away when cleared.
 */
function FacetedFilter({ facets, value: valueProp, defaultValue = {}, onValueChange, className }: { facets: Facet[]; value?: Filters; defaultValue?: Filters; onValueChange?: (f: Filters) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState<Filters>(defaultValue);
  const value = valueProp ?? inner;
  const set = (f: Filters) => { if (valueProp === undefined) setInner(f); onValueChange?.(f); };
  const [open, setOpen] = React.useState<string | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.2 };

  React.useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("pointerdown", off);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", off); window.removeEventListener("keydown", esc); };
  }, [open]);

  const toggle = (f: string, v: string) => {
    const cur = value[f] ?? [];
    const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    const out = { ...value, [f]: next };
    if (!next.length) delete out[f];
    set(out);
  };
  const active = facets.filter((f) => value[f.id]?.length);

  return (
    <div ref={root} data-slot="faceted-filter" className={cn("relative flex flex-wrap items-center gap-2", className)}>
      <LayoutGroup>
        <AnimatePresence mode="popLayout" initial={false}>
          {active.map((f) => {
            const vals = value[f.id];
            const first = f.options.find((o) => o.value === vals[0])?.label;
            return (
              <motion.div key={f.id} layout initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={spring} className="flex h-8 items-center overflow-hidden rounded-lg border bg-card text-sm">
                <span className="px-2.5 text-muted-foreground">{f.label}</span>
                <span className="border-l px-2 text-xs text-muted-foreground">{vals.length > 1 ? "is any of" : "is"}</span>
                <button type="button" onClick={() => setOpen(open === f.id ? null : f.id)} className="h-full border-l px-2.5 font-medium outline-none hover:bg-accent focus-visible:bg-accent">
                  {first}
                  {vals.length > 1 && <span className="ml-1 rounded bg-muted px-1 text-xs tabular-nums">+{vals.length - 1}</span>}
                </button>
                <button type="button" aria-label={`Remove ${f.label} filter`} onClick={() => { const o = { ...value }; delete o[f.id]; set(o); }} className="grid h-full w-8 place-items-center border-l text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:bg-accent"><X className="size-3.5" /></button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <motion.div layout transition={spring} className="relative">
          <button type="button" aria-haspopup="true" aria-expanded={open === "__add"} onClick={() => setOpen(open === "__add" ? null : "__add")} className="flex h-8 items-center gap-1.5 rounded-lg border border-dashed px-2.5 text-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <Plus className="size-3.5" /> Filter
          </button>
          {active.length > 0 && (
            <button type="button" onClick={() => set({})} className="ml-2 h-8 rounded-lg px-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Clear</button>
          )}
        </motion.div>
      </LayoutGroup>

      <AnimatePresence>
        {open && (
          <motion.div
            key={open === "__add" ? "add" : "facet"}
            initial={reduce ? false : { opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={spring}
            className="absolute z-50 mt-2 w-60 origin-top-left rounded-xl border bg-popover p-1 shadow-lg"
            style={{ top: "100%" }}
            role="dialog"
            aria-label="Filter options"
          >
            {open === "__add" ? (
              <ul className="grid">
                {facets.map((f) => (
                  <li key={f.id}>
                    <button type="button" autoFocus={f === facets[0]} onClick={() => setOpen(f.id)} className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent">
                      {f.label}
                      {value[f.id]?.length ? <span className="text-xs text-muted-foreground tabular-nums">{value[f.id].length}</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="grid" aria-label={facets.find((f) => f.id === open)?.label}>
                {facets.find((f) => f.id === open)?.options.map((o, n) => {
                  const on = value[open]?.includes(o.value);
                  return (
                    <li key={o.value}>
                      <button type="button" role="menuitemcheckbox" aria-checked={!!on} autoFocus={n === 0} onClick={() => toggle(open, o.value)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent">
                        <span className={cn("grid size-4 place-items-center rounded border transition-colors", on && "border-primary bg-primary text-primary-foreground")}>
                          <AnimatePresence>{on && <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}><Check className="size-3" strokeWidth={3} /></motion.span>}</AnimatePresence>
                        </span>
                        <span className="flex-1 text-left">{o.label}</span>
                        {o.count !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{o.count}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { FacetedFilter };
