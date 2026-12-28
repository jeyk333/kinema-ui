"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type TabItem = { id: string; label: string; icon: React.ReactNode; badge?: number };

/**
 * A phone-style tab bar. The active tab grows a pill with its label, the icon
 * hops, badges pop, and the pill glides between tabs on a spring.
 */
function BottomTabBar({ items, value: valueProp, defaultValue, onValueChange, className }: { items: TabItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id);
  const value = valueProp ?? inner;
  const [hops, setHops] = React.useState<Record<string, number>>({});
  const id = React.useId();
  const set = (v: string) => {
    setHops((h) => ({ ...h, [v]: (h[v] ?? 0) + 1 }));
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.4, bounce: 0.3 };

  return (
    <nav data-slot="bottom-tab-bar" aria-label="Main" className={cn("flex items-center justify-between gap-1 rounded-full border bg-card/90 p-1.5 shadow-lg backdrop-blur", className)}>
      {items.map((it, i) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            aria-current={on ? "page" : undefined}
            aria-label={it.badge ? `${it.label}, ${it.badge} new` : it.label}
            onClick={() => set(it.id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const n = items[(i + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length];
                set(n.id);
                (e.currentTarget.parentElement?.children[items.indexOf(n)] as HTMLElement)?.focus();
              }
            }}
            className={cn("relative flex h-11 items-center justify-center gap-2 rounded-full px-3.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            {on && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-primary" transition={spring} />}
            <motion.span key={hops[it.id] ?? 0} className="relative [&_svg]:size-5" animate={hops[it.id] && !reduce ? { y: [0, -6, 0], rotate: [0, -8, 0] } : undefined} transition={{ duration: 0.4 }}>
              {it.icon}
              {!!it.badge && (
                <motion.span key={it.badge} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.6 }} className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-semibold tabular-nums text-white">{it.badge}</motion.span>
              )}
            </motion.span>
            {on && (
              <motion.span className="relative overflow-hidden whitespace-nowrap" initial={reduce ? false : { width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} transition={spring}>
                {it.label}
              </motion.span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

export { BottomTabBar };
