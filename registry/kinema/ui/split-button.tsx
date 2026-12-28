"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SplitAction = { id: string; label: string; description?: string; icon?: React.ReactNode };

/**
 * A primary action with a menu of alternatives, like "Merge ▾". Picking an
 * alternative makes it the new main action, and its label rolls into place.
 */
function SplitButton({ actions, onAction, defaultAction, className }: { actions: SplitAction[]; onAction?: (id: string) => void; defaultAction?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [cur, setCur] = React.useState(defaultAction ?? actions[0].id);
  const [open, setOpen] = React.useState(false);
  const [hi, setHi] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const a = actions.find((x) => x.id === cur) ?? actions[0];
  React.useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", off);
    return () => { window.removeEventListener("pointerdown", off); };
  }, [open]);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.25, bounce: 0.2 };

  return (
    <div ref={root} data-slot="split-button" className={cn("relative inline-flex", className)}>
      <button type="button" onClick={() => onAction?.(a.id)} className="flex h-10 items-center gap-2 rounded-l-lg bg-primary pl-4 pr-3 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        {a.icon && <span className="[&_svg]:size-4">{a.icon}</span>}
        <span className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={a.id} initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={spring}>{a.label}</motion.span>
          </AnimatePresence>
        </span>
      </button>
      <button
        type="button"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => { setOpen((o) => !o); setHi(actions.findIndex((x) => x.id === cur)); }}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); } }}
        className="grid h-10 w-9 place-items-center rounded-r-lg border-l border-primary-foreground/20 bg-primary text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring}><ChevronDown className="size-4" /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="menu"
            tabIndex={-1}
            ref={(el) => el?.focus()}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => (h + 1) % actions.length); }
              if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => (h - 1 + actions.length) % actions.length); }
              if (e.key === "Enter") { e.preventDefault(); setCur(actions[hi].id); setOpen(false); }
              if (e.key === "Escape") setOpen(false);
            }}
            initial={reduce ? false : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={spring}
            className="absolute right-0 top-full z-30 mt-2 w-64 origin-top-right rounded-xl border bg-popover p-1 shadow-lg outline-none"
          >
            {actions.map((x, i) => (
              <li key={x.id} role="menuitemradio" aria-checked={x.id === cur} onPointerEnter={() => setHi(i)} onClick={() => { setCur(x.id); setOpen(false); }} className={cn("relative flex cursor-pointer gap-2 rounded-lg px-3 py-2 text-sm", hi === i && "bg-accent")}>
                <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", x.id === cur ? "bg-primary" : "bg-transparent")} />
                <span className="grid"><span className="font-medium">{x.label}</span>{x.description && <span className="text-xs text-muted-foreground">{x.description}</span>}</span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export { SplitButton };
