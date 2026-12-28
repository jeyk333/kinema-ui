"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, PartyPopper } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ChecklistTask = { id: string; title: string; description?: string; action?: { label: string; onClick?: () => void } };

/**
 * A getting-started checklist: a progress ring in the header, tasks that
 * expand to show how, ticks that draw themselves, and a small celebration
 * when everything is done. Collapses into a pill.
 */
function OnboardingChecklist({ tasks, done: doneProp, defaultDone = [], onDoneChange, title = "Get started", className }: { tasks: ChecklistTask[]; done?: string[]; defaultDone?: string[]; onDoneChange?: (ids: string[]) => void; title?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultDone);
  const done = doneProp ?? inner;
  const [open, setOpen] = React.useState<string | null>(tasks.find((t) => !done.includes(t.id))?.id ?? null);
  const [collapsed, setCollapsed] = React.useState(false);
  const set = (ids: string[]) => { if (doneProp === undefined) setInner(ids); onDoneChange?.(ids); };
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    set(next);
    if (!done.includes(id)) setOpen(tasks.find((t) => !next.includes(t.id))?.id ?? null);
  };
  const pct = done.length / tasks.length;
  const all = done.length === tasks.length;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.15 };

  return (
    <motion.div data-slot="onboarding-checklist" layout transition={spring} className={cn("w-full max-w-sm overflow-hidden rounded-2xl border bg-card shadow-sm", className)} style={{ borderRadius: 16 }}>
      <button type="button" aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)} className="flex w-full items-center gap-3 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span className="relative grid size-10 place-items-center">
          <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth="4" /><motion.circle cx="20" cy="20" r="17" fill="none" stroke={all ? "oklch(0.68 0.17 150)" : "var(--primary)"} strokeWidth="4" strokeLinecap="round" initial={false} animate={{ pathLength: pct }} transition={spring} /></svg>
          {all ? <PartyPopper className="size-4 text-emerald-700" /> : <span className="text-xs font-semibold tabular-nums">{done.length}/{tasks.length}</span>}
        </span>
        <span className="flex-1"><span className="block font-semibold">{all ? "You're all set" : title}</span><span className="text-xs text-muted-foreground">{all ? "Nice work. Everything is ready." : `${tasks.length - done.length} steps left`}</span></span>
        <motion.span animate={{ rotate: collapsed ? 180 : 0 }} transition={spring}><ChevronDown className="size-4 text-muted-foreground" /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.ul initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden border-t">
            {tasks.map((t) => {
              const ok = done.includes(t.id);
              const isOpen = open === t.id;
              return (
                <li key={t.id} className="border-b last:border-b-0">
                  <div className="flex items-center gap-3 px-4 py-3">
                    <button type="button" role="checkbox" aria-checked={ok} aria-label={`Mark "${t.title}" ${ok ? "not done" : "done"}`} onClick={() => toggle(t.id)} className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", ok ? "border-emerald-500 bg-emerald-500 text-white" : "border-muted-foreground/40 hover:border-primary")}>
                      <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true"><motion.path d="M2.5 6.5 5 9l4.5-5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: ok ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.3 }} /></svg>
                    </button>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : t.id)} className={cn("flex-1 text-left text-sm outline-none focus-visible:underline", ok && "text-muted-foreground line-through decoration-muted-foreground/50")}>{t.title}</button>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && (t.description || t.action) && (
                      <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
                        <div className="grid gap-2 px-4 pb-3 pl-12 text-sm text-muted-foreground">
                          {t.description}
                          {t.action && <button type="button" onClick={() => { t.action?.onClick?.(); if (!ok) toggle(t.id); }} className="w-fit rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.action.label}</button>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export { OnboardingChecklist };
