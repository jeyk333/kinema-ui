"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Cookie } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ConsentChoice = { necessary: true; analytics: boolean; marketing: boolean };

const CATS = [
  { id: "necessary", label: "Necessary", desc: "Sign-in, security and saving your choices. Always on.", locked: true },
  { id: "analytics", label: "Analytics", desc: "Anonymous counts of which pages people visit." },
  { id: "marketing", label: "Marketing", desc: "Measuring ads and showing relevant ones elsewhere." },
] as const;

/**
 * A cookie banner that respects people: Reject is as easy as Accept, and
 * Customise grows the card into per-category switches. It slides up from the
 * corner and remembers nothing on its own; you store the choice.
 */
function CookieConsent({ onChoose, open: openProp, defaultOpen = true, position = "fixed", className }: { onChoose?: (c: ConsentChoice) => void; open?: boolean; defaultOpen?: boolean; /** Use "absolute" to keep it inside a container (demos). */ position?: "fixed" | "absolute"; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const [custom, setCustom] = React.useState(false);
  const [c, setC] = React.useState({ analytics: false, marketing: false });
  const choose = (v: ConsentChoice) => { onChoose?.(v); setInner(false); setCustom(false); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.2 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-slot="cookie-consent"
          role="dialog"
          aria-label="Cookie preferences"
          layout
          initial={reduce ? false : { y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.96 }}
          transition={spring}
          className={cn(position, "bottom-4 left-4 right-4 z-50 max-w-sm rounded-2xl border bg-card p-5 shadow-xl sm:right-auto", className)}
          style={{ borderRadius: 16 }}
        >
          <motion.div layout="position" className="flex items-start gap-3">
            <motion.span animate={reduce ? undefined : { rotate: [0, -12, 10, 0] }} transition={{ duration: 0.8, delay: 0.4 }} className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-500/15 text-amber-600"><Cookie className="size-5" /></motion.span>
            <div className="grid gap-1">
              <p className="font-semibold">We use a few cookies</p>
              <p className="text-sm text-muted-foreground">Some keep the site working. Others help us improve it, only if you say yes.</p>
            </div>
          </motion.div>
          <AnimatePresence initial={false}>
            {custom && (
              <motion.ul initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="mt-4 grid gap-3 overflow-hidden">
                {CATS.map((cat) => {
                  const on = "locked" in cat ? true : c[cat.id as "analytics" | "marketing"];
                  return (
                    <li key={cat.id} className="flex items-start gap-3 rounded-xl bg-muted/50 p-3">
                      <div className="flex-1"><p className="text-sm font-medium">{cat.label}</p><p className="text-xs text-muted-foreground">{cat.desc}</p></div>
                      <button type="button" role="switch" aria-checked={on} aria-label={cat.label} disabled={"locked" in cat} onClick={() => setC((x) => ({ ...x, [cat.id]: !on }))} className={cn("relative h-6 w-10 shrink-0 rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60", on ? "bg-primary" : "bg-muted-foreground/30")}>
                        <motion.span className="absolute top-0.5 size-5 rounded-full bg-white shadow" animate={{ left: on ? 18 : 2 }} transition={spring} />
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
          <motion.div layout="position" className="mt-4 flex flex-wrap gap-2">
            {custom ? (
              <button type="button" onClick={() => choose({ necessary: true, ...c })} className="h-9 flex-1 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">Save choices</button>
            ) : (
              <>
                <button type="button" onClick={() => choose({ necessary: true, analytics: false, marketing: false })} className="h-9 flex-1 rounded-lg border px-3 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">Reject all</button>
                <button type="button" onClick={() => choose({ necessary: true, analytics: true, marketing: true })} className="h-9 flex-1 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">Accept all</button>
              </>
            )}
            <button type="button" onClick={() => setCustom((x) => !x)} className="h-9 w-full rounded-lg text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">{custom ? "Back" : "Customise"}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { CookieConsent };
