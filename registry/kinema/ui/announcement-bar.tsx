"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Announcement = { id: string; text: string; href?: string; cta?: string };

/**
 * The thin bar at the top of a site. Several messages rotate with a vertical
 * slide (pausing on hover or focus), a shimmer sweeps across now and then,
 * and closing it folds the bar away.
 */
function AnnouncementBar({ items, interval = 4000, onDismiss, tone = "dark", className }: { items: Announcement[]; interval?: number; onDismiss?: () => void; tone?: "dark" | "brand" | "light"; className?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [open, setOpen] = React.useState(true);
  React.useEffect(() => {
    if (paused || items.length < 2 || reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), interval);
    return () => { clearInterval(t); };
  }, [paused, items.length, interval, reduce]);
  const it = items[i];
  const tones = { dark: "bg-foreground text-background", brand: "bg-primary text-primary-foreground", light: "bg-muted text-foreground" };

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div data-slot="announcement-bar" role="region" aria-label="Announcement" initial={false} exit={{ height: 0, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }} className={cn("relative overflow-hidden", tones[tone], className)} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          {!reduce && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 animate-[kinema-bar-shine_6s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent" />}
          <style>{`@keyframes kinema-bar-shine{0%,70%{transform:translateX(0)}100%{transform:translateX(450%)}}`}</style>
          <div className="relative mx-auto flex h-10 max-w-6xl items-center justify-center gap-3 px-10 text-sm">
            <div className="relative h-5 flex-1 overflow-hidden text-center" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p key={it.id} initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }} className="truncate">
                  {it.text}
                  {it.href && (
                    <a href={it.href} className="group ml-2 inline-flex items-center gap-1 font-semibold underline-offset-4 outline-none hover:underline focus-visible:underline">
                      {it.cta ?? "Learn more"}<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>
            {items.length > 1 && (
              <div className="hidden gap-1 sm:flex" aria-hidden="true">
                {items.map((x, k) => <span key={x.id} className={cn("size-1.5 rounded-full bg-current transition-opacity", k === i ? "opacity-90" : "opacity-30")} />)}
              </div>
            )}
            <button type="button" aria-label="Dismiss announcement" onClick={() => { setOpen(false); onDismiss?.(); }} className="absolute right-2 grid size-7 place-items-center rounded-md opacity-70 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current"><X className="size-4" /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { AnnouncementBar };
