"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A strip of colour swatches for themes, labels or brand colours. The picked
 * swatch grows and shows a tick in a contrasting colour; hover expands a
 * swatch to show its name and value; click the value to copy it.
 */
function ColorSwatch({ colors, value: valueProp, defaultValue, onValueChange, label = "Colour", className }: { colors: { name: string; value: string }[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue ?? colors[0]?.value);
  const value = valueProp ?? inner;
  const [hover, setHover] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);
  const set = (v: string) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const light = (c: string) => {
    const m = /oklch\(\s*([\d.]+)/.exec(c);
    if (m) return Number(m[1]) > 0.7;
    const h = c.replace("#", "");
    if (h.length !== 6) return false;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return r * 0.299 + g * 0.587 + b * 0.114 > 160;
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.3 };
  const cur = colors.find((c) => c.value === (hover ?? value));

  return (
    <div data-slot="color-swatch" className={cn("grid gap-3", className)}>
      <div role="radiogroup" aria-label={label} className="flex h-14 items-center gap-1.5" onPointerLeave={() => setHover(null)}>
        {colors.map((c) => {
          const on = c.value === value;
          const wide = hover === c.value;
          return (
            <motion.button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={c.name}
              onClick={() => set(c.value)}
              onPointerEnter={() => setHover(c.value)}
              onFocus={() => setHover(c.value)}
              animate={{ width: wide ? 72 : on ? 48 : 40, height: on ? 52 : 40 }}
              transition={spring}
              className="relative grid shrink-0 place-items-center rounded-xl border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              style={{ background: c.value }}
            >
              <AnimatePresence>{on && <motion.span initial={reduce ? false : { scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={spring} className={light(c.value) ? "text-black" : "text-white"}><Check className="size-4" strokeWidth={3} /></motion.span>}</AnimatePresence>
            </motion.button>
          );
        })}
      </div>
      {cur && (
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{cur.name}</span>
          <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(cur.value); } catch { /* ignore */ } setCopied(cur.value); setTimeout(() => setCopied(null), 1200); }} className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
            {copied === cur.value ? "Copied" : cur.value}
          </button>
        </div>
      )}
    </div>
  );
}

export { ColorSwatch };
