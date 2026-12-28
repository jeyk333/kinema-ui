"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Bell, CalendarDays, MessagesSquare } from "lucide-react";
import { useReducedMotion } from "@/lib/motion";

const TABS = [
  { id: "plan", icon: CalendarDays, title: "Plan", body: "Drag work onto a timeline and see who is overloaded before it happens.", tone: "oklch(0.5 0.17 265)" },
  { id: "talk", icon: MessagesSquare, title: "Discuss", body: "Threads live next to the work, so decisions never get lost in chat.", tone: "oklch(0.5 0.15 165)" },
  { id: "ship", icon: Bell, title: "Ship", body: "Release notes write themselves from what was merged this week.", tone: "oklch(0.5 0.14 70)" },
  { id: "learn", icon: BarChart3, title: "Learn", body: "Cycle time, throughput and focus time, without a spreadsheet.", tone: "oklch(0.5 0.19 20)" },
];

/** Feature list on the left that auto-advances with a progress line; the visual on the right morphs to match. */
export function Features03() {
  const reduce = useReducedMotion();
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  React.useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % TABS.length), 5000);
    return () => clearTimeout(t);
  }, [i, paused, reduce]);
  const t = TABS[i];
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 lg:grid-cols-2" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div>
        <h2 className="mb-8 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">From idea to release, in one flow</h2>
        <div role="tablist" aria-orientation="vertical" className="grid gap-1">
          {TABS.map((x, k) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={k === i}
              onClick={() => setI(k)}
              className={`relative overflow-hidden rounded-xl p-4 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 ${k === i ? "bg-card shadow-sm ring-1 ring-border" : "hover:bg-accent/60"}`}
            >
              <span className="flex items-center gap-3">
                <x.icon className="size-5" style={{ color: k === i ? x.tone : undefined }} />
                <span className="font-semibold">{x.title}</span>
              </span>
              <AnimatePresence initial={false}>
                {k === i && (
                  <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pl-8 text-sm text-muted-foreground">
                    <span className="block pt-1">{x.body}</span>
                  </motion.p>
                )}
              </AnimatePresence>
              {k === i && !reduce && (
                <motion.span key={`${i}-${paused}`} className="absolute bottom-0 left-0 h-0.5" style={{ background: x.tone }} initial={{ width: "0%" }} animate={{ width: paused ? undefined : "100%" }} transition={{ duration: 5, ease: "linear" }} />
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-card" aria-hidden="true">
        <AnimatePresence mode="popLayout">
          <motion.div key={t.id} className="absolute inset-0 p-6" initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: "blur(8px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04, filter: "blur(8px)" }} transition={{ type: "spring", visualDuration: 0.5, bounce: 0.1 }}>
            <div className="absolute inset-0" style={{ background: `radial-gradient(70% 60% at 70% 20%, color-mix(in oklch, ${t.tone} 22%, transparent), transparent)` }} />
            <div className="relative grid h-full gap-3">
              {Array.from({ length: 4 }, (_, r) => (
                <motion.div key={r} className="flex items-center gap-3 rounded-xl border bg-background/80 p-3 backdrop-blur" initial={reduce ? false : { x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.08 * r, type: "spring", visualDuration: 0.4, bounce: 0.2 }}>
                  <span className="size-8 rounded-lg" style={{ background: t.tone, opacity: 1 - r * 0.18 }} />
                  <span className="grid flex-1 gap-1.5">
                    <span className="h-2 rounded-full bg-foreground/20" style={{ width: `${80 - r * 12}%` }} />
                    <span className="h-2 w-1/3 rounded-full bg-foreground/10" />
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
