"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Check } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Selectable chips. Picking one grows a tick into it and tints it; in single
 * mode the highlight glides between chips. A max can be set, and the chips
 * you can't add shake gently when you try.
 */
function ChipGroup({ options, value: valueProp, defaultValue = [], onValueChange, multiple = true, max, label, className }: { options: { value: string; label: string; icon?: React.ReactNode }[]; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; multiple?: boolean; max?: number; label: string; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [shake, setShake] = React.useState<{ v: string; n: number } | null>(null);
  const id = React.useId();
  const set = (v: string[]) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const toggle = (v: string) => {
    if (!multiple) return set(value[0] === v ? [] : [v]);
    if (value.includes(v)) return set(value.filter((x) => x !== v));
    if (max && value.length >= max) { setShake((s) => ({ v, n: (s?.n ?? 0) + 1 })); return; }
    set([...value, v]);
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.3 };

  return (
    <div data-slot="chip-group" role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      <LayoutGroup id={id}>
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <motion.button
              key={o.value + (shake?.v === o.value ? `-${shake.n}` : "")}
              layout
              type="button"
              aria-pressed={on}
              onClick={() => toggle(o.value)}
              animate={shake?.v === o.value && !reduce ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
              transition={shake?.v === o.value ? { duration: 0.3 } : spring}
              className={cn("relative flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", on ? "border-primary text-primary-foreground" : "hover:bg-accent")}
            >
              {on && <motion.span layoutId={multiple ? undefined : "chip-hl"} className="absolute inset-0 rounded-full bg-primary" initial={multiple && !reduce ? { opacity: 0, scale: 0.8 } : false} animate={{ opacity: 1, scale: 1 }} transition={spring} />}
              <AnimatePresence initial={false}>
                {on && multiple && (
                  <motion.span initial={reduce ? false : { width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={spring} className="relative overflow-hidden"><Check className="size-3.5" strokeWidth={3} /></motion.span>
                )}
              </AnimatePresence>
              {o.icon && <span className="relative [&_svg]:size-4">{o.icon}</span>}
              <span className="relative">{o.label}</span>
            </motion.button>
          );
        })}
      </LayoutGroup>
      {max && multiple && <p className="w-full text-xs text-muted-foreground" aria-live="polite">{value.length} of {max} picked{value.length >= max ? ". Remove one to pick another." : ""}</p>}
    </div>
  );
}

export { ChipGroup };
