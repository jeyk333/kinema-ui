"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pipette } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const hexOk = (s: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s);

/**
 * A colour field: type a hex, open the system picker from the swatch, or use
 * the eyedropper to grab any colour on screen (where supported). The swatch
 * morphs to the new colour and recent picks are kept as chips.
 */
function ColorInput({ value: valueProp, defaultValue = "#6366f1", onValueChange, label = "Colour", className }: { value?: string; defaultValue?: string; onValueChange?: (v: string) => void; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [text, setText] = React.useState(value);
  const [recent, setRecent] = React.useState<string[]>([]);
  const [canDrop, setCanDrop] = React.useState(false);
  React.useEffect(() => { setCanDrop("EyeDropper" in window); }, []);
  React.useEffect(() => { setText(value); }, [value]);
  const set = (v: string) => {
    if (!hexOk(v)) return;
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
    setRecent((r) => [v, ...r.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 6));
  };
  const drop = async () => {
    try {
      const ED = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
      const r = await new ED().open();
      set(r.sRGBHex);
    } catch { /* cancelled */ }
  };

  return (
    <div data-slot="color-input" className={cn("grid w-full max-w-xs gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex h-11 items-center gap-2 rounded-xl border bg-background pl-1.5 pr-1 focus-within:ring-2 focus-within:ring-ring">
        <label className="relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-black/10">
          <motion.span className="absolute inset-0" animate={{ backgroundColor: value }} transition={reduce ? { duration: 0 } : { duration: 0.35 }} />
          <input type="color" aria-label="Open colour picker" value={value.length === 4 ? "#" + value.slice(1).split("").map((x) => x + x).join("") : value} onChange={(e) => set(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <input id={id} value={text} spellCheck={false} onChange={(e) => { const v = e.target.value.startsWith("#") ? e.target.value : "#" + e.target.value; setText(v); if (hexOk(v)) set(v); }} onBlur={() => setText(value)} aria-invalid={!hexOk(text)} className="h-full min-w-0 flex-1 bg-transparent font-mono text-sm uppercase outline-none aria-[invalid=true]:text-destructive" />
        {canDrop && <button type="button" aria-label="Pick a colour from the screen" onClick={drop} className="grid size-9 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><Pipette className="size-4" /></button>}
      </div>
      {recent.length > 0 && (
        <div className="flex gap-1.5" aria-label="Recent colours">
          <AnimatePresence initial={false}>
            {recent.map((c) => <motion.button key={c} layout type="button" aria-label={`Use ${c}`} onClick={() => set(c)} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="size-6 rounded-md border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ background: c }} />)}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export { ColorInput };
