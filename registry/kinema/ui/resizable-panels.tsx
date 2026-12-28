"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Two panes with a handle between them. Drag to resize, double click the
 * handle to reset, and drag a pane below its minimum to collapse it with a
 * snap. The handle is a keyboard slider (arrows, Home, End, Enter to toggle).
 */
function ResizablePanels({ first, second, direction = "horizontal", defaultSize = 40, min = 20, collapsible = true, height = 360, className }: { first: React.ReactNode; second: React.ReactNode; direction?: "horizontal" | "vertical"; /** First pane size in %. */ defaultSize?: number; min?: number; collapsible?: boolean; height?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const size = useMotionValue(defaultSize);
  const [val, setVal] = React.useState(defaultSize);
  const [drag, setDrag] = React.useState(false);
  const last = React.useRef(defaultSize);
  React.useEffect(() => size.on("change", (v) => setVal(Math.round(v))), [size]);
  const h = direction === "horizontal";
  const basis = useTransform(size, (v) => `${v}%`);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.2 };
  const settle = () => {
    const v = size.get();
    if (collapsible && v < min / 2) animate(size, 0, spring);
    else if (collapsible && v > 100 - min / 2) animate(size, 100, spring);
    else if (v < min) animate(size, min, spring);
    else if (v > 100 - min) animate(size, 100 - min, spring);
    if (v >= min && v <= 100 - min) last.current = v;
  };
  const at = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.max(0, Math.min(100, h ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100));
  };
  return (
    <div ref={ref} data-slot="resizable-panels" className={cn("flex w-full overflow-hidden rounded-xl border bg-card", h ? "flex-row" : "flex-col", className)} style={{ height }}>
      <motion.div className="min-h-0 min-w-0 shrink-0 overflow-auto" style={{ flexBasis: basis }}>{first}</motion.div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={h ? "vertical" : "horizontal"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={val}
        aria-label="Resize panes"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag(true); }}
        onPointerMove={(e) => drag && size.set(at(e))}
        onPointerUp={() => { setDrag(false); settle(); }}
        onDoubleClick={() => animate(size, defaultSize, spring)}
        onKeyDown={(e) => {
          const k = e.key;
          const step = e.shiftKey ? 10 : 2;
          if (k === (h ? "ArrowLeft" : "ArrowUp")) size.set(Math.max(0, size.get() - step));
          else if (k === (h ? "ArrowRight" : "ArrowDown")) size.set(Math.min(100, size.get() + step));
          else if (k === "Home") animate(size, collapsible ? 0 : min, spring);
          else if (k === "End") animate(size, collapsible ? 100 : 100 - min, spring);
          else if (k === "Enter") animate(size, size.get() < 1 ? last.current : 0, spring);
          else return;
          e.preventDefault();
          if (k.startsWith("Arrow")) settle();
        }}
        className={cn("group relative z-10 flex shrink-0 items-center justify-center bg-border outline-none focus-visible:bg-ring", h ? "w-px cursor-col-resize" : "h-px cursor-row-resize")}
      >
        <span className={cn("absolute", h ? "inset-y-0 -inset-x-2" : "inset-x-0 -inset-y-2")} />
        <motion.span className={cn("rounded-full border bg-background shadow-sm", h ? "h-8 w-2" : "h-2 w-8")} animate={{ scale: drag ? 1.25 : 1 }} />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{second}</div>
    </div>
  );
}

export { ResizablePanels };
