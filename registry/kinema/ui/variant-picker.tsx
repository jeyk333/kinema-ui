"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type VariantColor = { id: string; name: string; hex: string };
export type VariantSize = { id: string; label: string; stock: number };

/**
 * Product options as on a shop page: colour swatches with a ring that glides
 * and a name that rolls, sizes with a sliding pill, out-of-stock sizes struck
 * through, and a low-stock note that pops in.
 */
function VariantPicker({ colors, sizes, value: valueProp, defaultValue, onValueChange, className }: { colors: VariantColor[]; sizes: VariantSize[]; value?: { color: string; size: string | null }; defaultValue?: { color: string; size: string | null }; onValueChange?: (v: { color: string; size: string | null }) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue ?? { color: colors[0].id, size: null });
  const value = valueProp ?? inner;
  const set = (v: typeof value) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const id = React.useId();
  const color = colors.find((c) => c.id === value.color) ?? colors[0];
  const size = sizes.find((s) => s.id === value.size);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.25 };

  return (
    <div data-slot="variant-picker" className={cn("grid gap-5", className)}>
      <fieldset className="grid gap-2">
        <legend className="mb-2 flex gap-1.5 text-sm">
          <span className="text-muted-foreground">Colour:</span>
          <span className="relative inline-flex overflow-hidden font-medium">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={color.id} initial={reduce ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={spring}>{color.name}</motion.span>
            </AnimatePresence>
          </span>
        </legend>
        <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
          {colors.map((c) => {
            const on = c.id === value.color;
            return (
              <button key={c.id} type="button" role="radio" aria-checked={on} aria-label={c.name} onClick={() => set({ ...value, color: c.id })} className="relative grid size-10 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                {on && <motion.span layoutId={`${id}-ring`} className="absolute inset-0 rounded-full border-2 border-foreground" transition={spring} />}
                <motion.span className="size-7 rounded-full border border-black/10" style={{ background: c.hex }} whileHover={reduce ? undefined : { scale: 1.1 }} whileTap={reduce ? undefined : { scale: 0.9 }} />
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="grid gap-2">
        <legend className="mb-2 flex w-full justify-between text-sm"><span><span className="text-muted-foreground">Size:</span> <span className="font-medium">{size?.label ?? "Choose one"}</span></span></legend>
        <div role="radiogroup" aria-label="Size" className="grid grid-cols-5 gap-2">
          {sizes.map((s) => {
            const on = s.id === value.size;
            const out = s.stock === 0;
            return (
              <button key={s.id} type="button" role="radio" aria-checked={on} disabled={out} aria-label={`${s.label}${out ? ", sold out" : ""}`} onClick={() => set({ ...value, size: s.id })} className={cn("relative h-11 overflow-hidden rounded-lg border text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", out ? "cursor-not-allowed text-muted-foreground/50" : "hover:border-foreground", on && "border-foreground text-background")}>
                {on && <motion.span layoutId={`${id}-size`} className="absolute inset-0 bg-foreground" transition={spring} />}
                {out && <svg className="absolute inset-0 size-full" aria-hidden="true"><line x1="0" y1="100%" x2="100%" y2="0" stroke="currentColor" strokeWidth="1" /></svg>}
                <span className="relative">{s.label}</span>
              </button>
            );
          })}
        </div>
        <AnimatePresence>
          {size && size.stock > 0 && size.stock <= 3 && (
            <motion.p key={size.id} role="status" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-sm font-medium text-amber-600">Only {size.stock} left in {size.label}</motion.p>
          )}
        </AnimatePresence>
      </fieldset>
    </div>
  );
}

export { VariantPicker };
