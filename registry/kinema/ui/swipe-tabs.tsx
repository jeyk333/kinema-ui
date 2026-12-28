"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SwipeTab = { id: string; label: string; content: React.ReactNode };

/**
 * Mobile-style tabs you can swipe between. The underline tracks your finger
 * in real time (it stretches between tabs mid-swipe), panels follow with
 * rubber-banding at the ends, and a fling changes tab.
 */
function SwipeTabs({ tabs, defaultValue, onValueChange, className }: { tabs: SwipeTab[]; defaultValue?: string; onValueChange?: (id: string) => void; className?: string }) {
  const reduce = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(360);
  const [i, setI] = React.useState(Math.max(0, tabs.findIndex((t) => t.id === defaultValue)));
  const x = useMotionValue(0);
  React.useEffect(() => {
    const ro = new ResizeObserver(([e]) => { setW(e.contentRect.width); x.set(-i * e.contentRect.width); });
    ro.observe(box.current!);
    return () => { ro.disconnect(); };
  }, [i, x]);
  const go = (n: number) => {
    const c = Math.max(0, Math.min(tabs.length - 1, n));
    setI(c);
    onValueChange?.(tabs[c].id);
    animate(x, -c * w, reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.35, bounce: 0.1 });
  };
  const progress = useTransform(x, (v) => -v / (w || 1));
  const left = useTransform(progress, (p) => `${(p / tabs.length) * 100}%`);

  return (
    <div data-slot="swipe-tabs" className={cn("overflow-hidden rounded-2xl border bg-card", className)}>
      <div role="tablist" className="relative grid border-b" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }} onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
        {tabs.map((t, k) => (
          <button key={t.id} type="button" role="tab" aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => go(k)} className={cn("h-11 text-sm font-medium outline-none transition-colors focus-visible:bg-accent", k === i ? "text-foreground" : "text-muted-foreground")}>{t.label}</button>
        ))}
        <motion.span aria-hidden="true" className="absolute bottom-0 h-0.5 rounded-full bg-primary" style={{ left, width: `${100 / tabs.length}%` }} />
      </div>
      <div ref={box} className="overflow-hidden">
        <motion.div
          className="flex touch-pan-y"
          style={{ x, width: w * tabs.length }}
          drag="x"
          dragConstraints={{ left: -(tabs.length - 1) * w, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            const swipe = info.offset.x + info.velocity.x * 0.2;
            go(swipe < -w / 4 ? i + 1 : swipe > w / 4 ? i - 1 : i);
          }}
        >
          {tabs.map((t, k) => (
            <div key={t.id} role="tabpanel" aria-hidden={k !== i} className="shrink-0 p-5" style={{ width: w }}>{t.content}</div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export { SwipeTabs };
