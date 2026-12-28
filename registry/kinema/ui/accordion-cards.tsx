"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type PanelItem = { id: string; title: string; description?: string; image?: string; color?: string; icon?: React.ReactNode };

/**
 * Image panels that open sideways. One panel is wide and tells its story;
 * hover, focus or tap another and it slides open while the rest fold into
 * slim spines. Stacks vertically on narrow screens.
 */
function AccordionCards({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  height = 360,
  className,
}: {
  items: PanelItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  height?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id);
  const active = valueProp ?? inner;
  const set = (id: string) => {
    if (valueProp === undefined) setInner(id);
    onValueChange?.(id);
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.5, bounce: 0.15 };

  return (
    <div data-slot="accordion-cards" role="tablist" aria-orientation="horizontal" className={cn("flex w-full flex-col gap-2 sm:flex-row", className)} style={{ ["--h" as string]: `${height}px` }}>
      {items.map((it, i) => {
        const open = it.id === active;
        return (
          <motion.button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={open}
            onClick={() => set(it.id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && set(it.id)}
            onFocus={() => set(it.id)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const next = items[(i + d + items.length) % items.length];
              (e.currentTarget.parentElement?.children[items.indexOf(next)] as HTMLElement)?.focus();
            }}
            layout
            transition={spring}
            className={cn(
              "group relative h-24 min-w-0 overflow-hidden rounded-2xl text-left text-white outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:h-[var(--h)]",
              open ? "h-64 sm:flex-[5]" : "sm:flex-1"
            )}
            style={{ background: it.color ?? "oklch(0.3 0.03 260)" }}
          >
            {it.image && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${it.image})` }}
                animate={{ scale: open ? 1 : 1.15, filter: open ? "saturate(1)" : "saturate(0.6) brightness(0.8)" }}
                transition={spring}
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
              {it.icon && <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur [&_svg]:size-4">{it.icon}</span>}
              <span className="min-w-0">
                <motion.span layout="position" className={cn("block font-semibold", open ? "text-lg" : "text-sm sm:sr-only")}>
                  {it.title}
                </motion.span>
                {it.description && (
                  <motion.span
                    className="block max-w-sm text-sm text-white/80"
                    initial={false}
                    animate={{ opacity: open ? 1 : 0, y: open ? 0 : 8, height: open ? "auto" : 0 }}
                    transition={{ ...spring, delay: open && !reduce ? 0.12 : 0 }}
                  >
                    {it.description}
                  </motion.span>
                )}
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export { AccordionCards };
export type { PanelItem };
