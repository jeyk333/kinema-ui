"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

type Item = { value: string; label: React.ReactNode; disabled?: boolean };

/**
 * Tabs whose indicator melts from one tab to the next like a drop of liquid.
 * Two blobs travel on different springs inside an SVG "goo" filter, so they
 * stretch apart and merge back together. Works as a real tablist: arrow keys,
 * Home and End move the selection.
 */
function LiquidTabs({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  goo = 7,
  size = "default",
  className,
  "aria-label": ariaLabel,
}: {
  items: Item[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** How stretchy the liquid is. 0 turns the effect off. */
  goo?: number;
  size?: "sm" | "default" | "lg";
  className?: string;
  "aria-label"?: string;
}) {
  const springs = useSprings();
  const reduce = useReducedMotion();
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? items[0]?.value ?? "",
    onChange: onValueChange,
  });
  const filterId = React.useId().replace(/:/g, "");
  const listRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const lead = { x: useMotionValue(0), w: useMotionValue(0) };
  const tail = { x: useMotionValue(0), w: useMotionValue(0) };
  const [ready, setReady] = React.useState(false);
  const index = Math.max(0, items.findIndex((i) => i.value === value));

  const place = React.useCallback(
    (instant: boolean) => {
      const el = tabRefs.current[index];
      if (!el) return;
      const x = el.offsetLeft;
      const w = el.offsetWidth;
      if (instant || reduce) {
        [lead, tail].forEach((b) => {
          b.x.set(x);
          b.w.set(w);
        });
        return;
      }
      const fast = { ...springs.snappy };
      // The tail lags behind, which is what pulls the drop into a stretched shape.
      const slow = { type: "spring" as const, visualDuration: (springs.snappy.visualDuration ?? 0.28) * 1.9, bounce: 0.2 };
      animate(lead.x, x, fast);
      animate(lead.w, w, fast);
      animate(tail.x, x, slow);
      animate(tail.w, w, slow);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, reduce, springs]
  );

  React.useLayoutEffect(() => {
    place(!ready);
    if (!ready) setReady(true);
  }, [place, ready]);

  React.useEffect(() => {
    const ro = new ResizeObserver(() => place(true));
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [place]);

  const enabled = items.map((i, n) => (i.disabled ? -1 : n)).filter((n) => n >= 0);
  const move = (to: number) => {
    const next = items[to];
    if (!next) return;
    setValue(next.value);
    tabRefs.current[to]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const at = enabled.indexOf(index);
    let to: number | undefined;
    if (e.key === "ArrowRight") to = enabled[(at + 1) % enabled.length];
    else if (e.key === "ArrowLeft") to = enabled[(at - 1 + enabled.length) % enabled.length];
    else if (e.key === "Home") to = enabled[0];
    else if (e.key === "End") to = enabled[enabled.length - 1];
    if (to === undefined) return;
    e.preventDefault();
    move(to);
  };

  const pad = size === "sm" ? "h-8 px-3 text-xs" : size === "lg" ? "h-12 px-5 text-base" : "h-10 px-4 text-sm";

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      data-slot="liquid-tabs"
      onKeyDown={onKeyDown}
      className={cn("relative inline-flex items-center rounded-full bg-muted p-1", className)}
    >
      {goo > 0 && (
        <svg aria-hidden="true" className="absolute size-0">
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation={goo} result="blur" />
            <feColorMatrix in="blur" mode="matrix" values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${goo * 3} -${goo * 1.4}`} result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </svg>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={goo > 0 ? { filter: `url(#${filterId})` } : undefined}>
        {[lead, tail].map((b, n) => (
          <motion.div
            key={n}
            data-slot="liquid-tabs-indicator"
            className={cn("absolute top-1 bottom-1 rounded-full bg-primary", !ready && "opacity-0", n === 1 && goo === 0 && "hidden")}
            style={{ x: b.x, width: b.w }}
          />
        ))}
      </div>
      {items.map((item, n) => {
        const active = n === index;
        return (
          <button
            key={item.value}
            ref={(el) => {
              tabRefs.current[n] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={item.disabled}
            data-slot="liquid-tabs-tab"
            data-state={active ? "active" : "inactive"}
            onClick={() => setValue(item.value)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap outline-none transition-colors duration-200",
              "focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              pad
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export { LiquidTabs };
