"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type DialAction = { id: string; label: string; icon: React.ReactNode; onSelect?: () => void };

/**
 * A floating action button that opens a stack of actions. The plus turns
 * into a cross, actions pop up one after another with labels, and a scrim
 * dims the page. Escape or clicking outside closes it.
 */
function SpeedDial({ actions, position = "absolute", className }: { actions: DialAction[]; position?: "fixed" | "absolute"; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  React.useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); };
  }, [open]);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.35 };

  return (
    <>
      <AnimatePresence>{open && <motion.div aria-hidden="true" className={cn(position, "inset-0 z-40 bg-background/60 backdrop-blur-[1px]")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />}</AnimatePresence>
      <div data-slot="speed-dial" className={cn(position, "bottom-5 right-5 z-50 flex flex-col items-end gap-3", className)}>
        <AnimatePresence>
          {open && (
            <motion.ul id={id} role="menu" className="flex flex-col items-end gap-2.5">
              {actions.map((a, i) => (
                <motion.li key={a.id} role="none" initial={reduce ? false : { opacity: 0, y: 16, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.6, transition: { delay: 0 } }} transition={{ ...spring, delay: reduce ? 0 : (actions.length - 1 - i) * 0.04 }} className="flex items-center gap-3">
                  <span className="rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow">{a.label}</span>
                  <button type="button" role="menuitem" autoFocus={i === actions.length - 1} aria-label={a.label} onClick={() => { a.onSelect?.(); setOpen(false); }} className="grid size-11 place-items-center rounded-full border bg-card shadow-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4">{a.icon}</button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
        <motion.button type="button" aria-label={open ? "Close actions" : "Open actions"} aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} whileTap={reduce ? undefined : { scale: 0.92 }} className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <motion.span animate={{ rotate: open ? 135 : 0 }} transition={spring}><Plus className="size-6" /></motion.span>
        </motion.button>
      </div>
    </>
  );
}

export { SpeedDial };
