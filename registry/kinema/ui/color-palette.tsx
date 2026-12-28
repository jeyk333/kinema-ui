"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Swatch = { id: number; h: number; c: number; l: number; locked: boolean };

function rnd(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const css = (s: Swatch) => `oklch(${s.l} ${s.c} ${s.h})`;
function harmony(seed: number, n: number, old?: Swatch[]): Swatch[] {
  const r = rnd(seed);
  const base = r() * 360;
  const modes = [30, 60, 120, 150, 180];
  const step = modes[Math.floor(r() * modes.length)] / 2;
  return Array.from({ length: n }, (_, i) => {
    if (old?.[i]?.locked) return old[i];
    return { id: seed * 10 + i, h: (base + i * step + (r() - 0.5) * 12) % 360, c: 0.06 + r() * 0.14, l: 0.35 + (i / (n - 1)) * 0.5 + (r() - 0.5) * 0.06, locked: false };
  });
}

/**
 * A palette generator people actually play with. Press space (or the button)
 * for a fresh harmony; lock the colours you like and they stay put; drag to
 * reorder; click to copy. Colours are in OKLCH, so the lightness ramp is even.
 */
function ColorPalette({ count = 5, onChange, className }: { count?: number; onChange?: (colors: string[]) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [seed, setSeed] = React.useState(7);
  const [sw, setSw] = React.useState(() => harmony(7, count));
  const [copied, setCopied] = React.useState<number | null>(null);
  const shuffle = React.useCallback(() => {
    const s = seed + 1;
    setSeed(s);
    setSw((old) => {
      const next = harmony(s * 7919, count, old);
      onChange?.(next.map(css));
      return next;
    });
  }, [seed, count, onChange]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target as HTMLElement).closest("input,textarea,button,[contenteditable]") && (e.target as HTMLElement).closest("[data-slot=color-palette]")) {
        e.preventDefault();
        shuffle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shuffle]);
  const dragFrom = React.useRef<number | null>(null);

  return (
    <div data-slot="color-palette" tabIndex={0} aria-label="Palette. Press space for new colours." className={cn("w-full outline-none", className)}>
      <div className="flex h-56 overflow-hidden rounded-2xl border sm:h-64">
        {sw.map((s, i) => (
          <motion.div
            key={s.id}
            layout
            draggable
            onDragStart={() => (dragFrom.current = i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              const from = dragFrom.current;
              if (from === null || from === i) return;
              setSw((list) => {
                const n = [...list];
                const [x] = n.splice(from, 1);
                n.splice(i, 0, x);
                return n;
              });
            }}
            className="group relative flex min-w-0 flex-1 cursor-grab flex-col items-center justify-end gap-1.5 pb-3 active:cursor-grabbing"
            animate={{ backgroundColor: css(s) }}
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.5, bounce: 0.1, delay: i * 0.03 }}
            style={{ color: s.l > 0.62 ? "oklch(0.2 0 0)" : "oklch(0.98 0 0)" }}
          >
            <button type="button" aria-pressed={s.locked} aria-label={s.locked ? "Unlock colour" : "Lock colour"} onClick={() => setSw((l) => l.map((x) => (x.id === s.id ? { ...x, locked: !x.locked } : x)))} className={cn("grid size-8 place-items-center rounded-full outline-none transition-opacity focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-current", s.locked ? "opacity-100" : "opacity-0 group-hover:opacity-70")}>
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <rect x="3" y="7" width="10" height="7" rx="1.5" fill={s.locked ? "currentColor" : "none"} />
                <motion.path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" animate={{ y: s.locked ? 0 : -1.5 }} />
              </svg>
            </button>
            <button type="button" onClick={() => { navigator.clipboard?.writeText(css(s)); setCopied(s.id); setTimeout(() => setCopied(null), 1100); }} className="relative max-w-full truncate rounded-md px-1.5 py-0.5 font-mono text-[11px] outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-current" aria-label={`Copy ${css(s)}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={copied === s.id ? "c" : "v"} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="block">
                  {copied === s.id ? "Copied" : `${Math.round(s.l * 100)} ${s.c.toFixed(2)} ${Math.round(s.h)}`}
                </motion.span>
              </AnimatePresence>
            </button>
          </motion.div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Press <kbd className="rounded border px-1.5 font-sans text-xs">Space</kbd> for new colours, lock the ones you like.</span>
        <button type="button" onClick={shuffle} className="rounded-md bg-foreground px-3 py-1.5 font-medium text-background outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">Generate</button>
      </div>
    </div>
  );
}

export { ColorPalette };
