"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Globe, Image as ImageIcon, Plus, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type ContextItem = { id: string; label: string; kind?: "file" | "page" | "image"; tokens: number };

const ICONS = { file: FileText, page: Globe, image: ImageIcon };
const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/**
 * What the model can see for this request. Each file or page is a chip with
 * its size in tokens, a bar shows how much of the budget is used, and it
 * turns red and shakes its head when you add more than will fit.
 */
function ContextChips({
  defaultItems = [],
  available = [],
  budget = 16000,
  onItemsChange,
  className,
}: {
  defaultItems?: ContextItem[];
  /** Things that can be added from the menu. */
  available?: ContextItem[];
  /** Token budget for attached context. */
  budget?: number;
  onItemsChange?: (items: ContextItem[]) => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [items, setItems] = React.useState(defaultItems);
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const used = items.reduce((a, i) => a + i.tokens, 0);
  const over = used > budget;
  const options = available.filter((a) => !items.some((i) => i.id === a.id));

  const update = (next: ContextItem[]) => {
    setItems(next);
    onItemsChange?.(next);
  };

  React.useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div
      ref={root}
      data-slot="context-chips"
      className={cn("w-full max-w-md", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <ul className="flex flex-wrap items-center gap-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => {
            const Icon = ICONS[item.kind ?? "file"];
            return (
              <motion.li
                key={item.id}
                layout={!reduce}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }}
                className="flex items-center gap-1.5 rounded-lg border bg-card py-1 pr-1 pl-2 text-xs"
              >
                <Icon aria-hidden="true" className="size-3.5 text-muted-foreground" />
                <span className="max-w-36 truncate font-medium">{item.label}</span>
                <span className="tabular-nums text-muted-foreground">{compact(item.tokens)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${item.label}`}
                  onClick={() => update(items.filter((i) => i.id !== item.id))}
                  className="grid size-5 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <X className="size-3" />
                </button>
              </motion.li>
            );
          })}
          <motion.li key="add" layout={!reduce} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={open}
              disabled={!options.length}
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-1 rounded-lg border border-dashed py-1 pr-2.5 pl-2 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-40"
            >
              <motion.span animate={{ rotate: open ? 45 : 0 }} className="grid place-items-center">
                <Plus aria-hidden="true" className="size-3.5" />
              </motion.span>
              Add context
            </button>
            <AnimatePresence>
              {open && (
                <motion.ul
                  role="menu"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ type: "spring", visualDuration: 0.25, bounce: 0.15 }}
                  className="absolute top-full left-0 z-20 mt-1.5 grid w-60 origin-top-left gap-0.5 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg"
                >
                  {options.map((o) => {
                    const Icon = ICONS[o.kind ?? "file"];
                    return (
                      <li key={o.id} role="none">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            update([...items, o]);
                            if (options.length <= 1) setOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:bg-accent"
                        >
                          <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
                          <span className="min-w-0 flex-1 truncate">{o.label}</span>
                          <span className="text-xs tabular-nums text-muted-foreground">{compact(o.tokens)}</span>
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </motion.li>
        </AnimatePresence>
      </ul>
      <motion.div key={over ? "over" : "ok"} animate={over && !reduce ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }} transition={{ duration: 0.35 }} className="mt-3 grid gap-1.5">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="meter" aria-label="Context used" aria-valuemin={0} aria-valuemax={budget} aria-valuenow={Math.min(used, budget)} aria-valuetext={`${used} of ${budget} tokens`}>
          <motion.div
            className={cn("h-full rounded-full", over ? "bg-destructive" : "bg-primary")}
            initial={false}
            animate={{ width: `${Math.min(100, (used / budget) * 100)}%` }}
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.5, bounce: 0.2 }}
          />
        </div>
        <p className={cn("text-xs tabular-nums", over ? "font-medium text-destructive" : "text-muted-foreground")} aria-live="polite">
          {over ? `${compact(used - budget)} tokens over the ${compact(budget)} budget. Remove something.` : `${compact(used)} of ${compact(budget)} tokens`}
        </p>
      </motion.div>
    </div>
  );
}

export { ContextChips };
export type { ContextItem };
