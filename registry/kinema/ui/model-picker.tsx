"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Model = { id: string; name: string; description: string; speed: number; smarts: number; cost: number; badge?: string };

/**
 * Choose an AI model by what matters. A compact trigger opens a panel where
 * each model shows speed, intelligence and cost as little bars that grow in;
 * the selection glides, and arrow keys move through. Esc closes.
 */
function ModelPicker({ models, value: valueProp, defaultValue, onValueChange, className }: { models: Model[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue ?? models[0]?.id);
  const value = valueProp ?? inner;
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const wrap = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();
  const current = models.find((m) => m.id === value) ?? models[0];
  const choose = (id: string) => {
    if (valueProp === undefined) setInner(id);
    onValueChange?.(id);
    setOpen(false);
  };
  React.useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, models.findIndex((m) => m.id === value)));
    const down = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open, models, value]);
  const Bar = ({ v, label, delay }: { v: number; label: string; delay: number }) => (
    <span className="grid gap-1">
      <span className="text-[10px] text-muted-foreground">{label}</span>
      <span className="flex gap-0.5">{[1, 2, 3, 4, 5].map((k) => <motion.span key={k} className={cn("h-1.5 w-3 rounded-full", k <= v ? "bg-foreground" : "bg-muted")} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: delay + k * 0.03 }} style={{ originX: 0 }} />)}</span>
    </span>
  );
  return (
    <div ref={wrap} data-slot="model-picker" className={cn("relative inline-block", className)}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)} onKeyDown={(e) => e.key === "ArrowDown" && (e.preventDefault(), setOpen(true))} className="flex h-9 items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/30">
        <motion.span key={current.id} initial={reduce ? false : { y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{current.name}</motion.span>
        <motion.svg animate={{ rotate: open ? 180 : 0 }} viewBox="0 0 12 12" className="size-3 text-muted-foreground" aria-hidden="true"><path d="M3 4.5L6 7.5l3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></motion.svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-activedescendant={`${listId}-${active}`}
            ref={(el) => el?.focus()}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") setActive((a) => Math.min(models.length - 1, a + 1));
              else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
              else if (e.key === "Enter") choose(models[active].id);
              else if (e.key === "Escape") setOpen(false);
              else return;
              e.preventDefault();
            }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ type: "spring", visualDuration: 0.22, bounce: 0.15 }}
            className="absolute top-full left-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] origin-top-left rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-xl outline-none"
          >
            {models.map((m, i) => (
              <li key={m.id} id={`${listId}-${i}`} role="option" aria-selected={m.id === value} onPointerEnter={() => setActive(i)} onClick={() => choose(m.id)} className="relative cursor-default rounded-lg p-2.5">
                {active === i && <motion.span layoutId={`${listId}-hl`} className="absolute inset-0 rounded-lg bg-accent" transition={{ type: "spring", visualDuration: 0.2, bounce: 0.15 }} />}
                <span className="relative flex items-center gap-2">
                  <span className="text-sm font-semibold">{m.name}</span>
                  {m.badge && <span className="rounded-full bg-foreground px-1.5 py-px text-[10px] font-semibold text-background">{m.badge}</span>}
                  {m.id === value && <span className="ml-auto text-success" aria-hidden="true">✓</span>}
                </span>
                <span className="relative mt-0.5 block text-xs text-muted-foreground">{m.description}</span>
                <span className="relative mt-2 flex gap-4">
                  <Bar v={m.speed} label="Speed" delay={i * 0.04} />
                  <Bar v={m.smarts} label="Intelligence" delay={i * 0.04 + 0.05} />
                  <Bar v={m.cost} label="Cost" delay={i * 0.04 + 0.1} />
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export { ModelPicker };
export type { Model as PickerModel };
