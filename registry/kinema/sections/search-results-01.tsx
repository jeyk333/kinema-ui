"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { FacetedFilter, type Filters } from "@/registry/kinema/ui/faceted-filter";
import { DualRangeSlider } from "@/registry/kinema/ui/dual-range-slider";
import { useReducedMotion } from "@/lib/motion";

type Item = { id: string; name: string; brand: string; color: string; size: string; price: number; swatch: string };
const BRANDS = ["Field", "Thread", "North"], COLORS = ["Moss", "Ink", "Sand", "Rust"], SIZES = ["S", "M", "L"];
const SW: Record<string, string> = { Moss: "oklch(0.55 0.08 140)", Ink: "oklch(0.3 0.05 260)", Sand: "oklch(0.85 0.05 80)", Rust: "oklch(0.55 0.14 40)" };
const ITEMS: Item[] = Array.from({ length: 18 }, (_, i) => {
  const color = COLORS[(i * 3) % 4];
  return { id: String(i), name: ["Heavy tee", "Overshirt", "Crew sweat", "Chore coat", "Beanie", "Tote"][i % 6], brand: BRANDS[(i * 5) % 3], color, size: SIZES[(i * 7) % 3], price: 28 + ((i * 37) % 140), swatch: SW[color] };
});
const count = (k: keyof Item, v: string) => ITEMS.filter((i) => i[k] === v).length;

/** Shop results with filter chips and a price range; cards reflow with springs as the filters change. */
export function SearchResults01() {
  const reduce = useReducedMotion();
  const [f, setF] = React.useState<Filters>({});
  const [price, setPrice] = React.useState<[number, number]>([20, 180]);
  const list = ITEMS.filter((i) => (!f.brand || f.brand.includes(i.brand)) && (!f.color || f.color.includes(i.color)) && (!f.size || f.size.includes(i.size)) && i.price >= price[0] && i.price <= price[1]);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.15 };
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-6 grid gap-4 md:grid-cols-[1fr_16rem] md:items-end">
        <div className="grid gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">Shop all <span className="text-base font-normal text-muted-foreground tabular-nums" aria-live="polite">{list.length} items</span></h2>
          <FacetedFilter value={f} onValueChange={setF} facets={[
            { id: "brand", label: "Brand", options: BRANDS.map((b) => ({ value: b, label: b, count: count("brand", b) })) },
            { id: "color", label: "Colour", options: COLORS.map((c) => ({ value: c, label: c, count: count("color", c) })) },
            { id: "size", label: "Size", options: SIZES.map((s) => ({ value: s, label: s, count: count("size", s) })) },
          ]} />
        </div>
        <DualRangeSlider label="Price" min={20} max={180} step={5} value={price} onValueChange={setPrice} format={(n) => `$${n}`} minGap={10} />
      </div>
      <motion.ul layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((i) => (
            <motion.li key={i.id} layout initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={spring} className="group">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted"><div className="size-full transition-transform duration-500 group-hover:scale-105" style={{ background: `linear-gradient(160deg, ${i.swatch}, color-mix(in oklch, ${i.swatch} 60%, black))` }} /></div>
              <div className="mt-2 flex justify-between text-sm"><span className="font-medium">{i.name}</span><span className="tabular-nums">${i.price}</span></div>
              <p className="text-xs text-muted-foreground">{i.brand} · {i.color} · {i.size}</p>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!list.length && <p className="py-16 text-center text-muted-foreground">Nothing matches. Remove a filter or widen the price range.</p>}
    </section>
  );
}
