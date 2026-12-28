"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Before and after, with a handle you drag across. Click anywhere to jump the
 * divider there on a spring, or hover to scrub when `hover` is on. Works
 * left-right or top-bottom, and the handle is a keyboard slider.
 */
function ImageCompare({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  alt = "",
  vertical = false,
  hover = false,
  defaultValue = 50,
  aspect = 16 / 10,
  className,
}: {
  /** An image URL or any node. */
  before: string | React.ReactNode;
  after: string | React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  alt?: string;
  vertical?: boolean;
  /** Follow the pointer without pressing. */
  hover?: boolean;
  defaultValue?: number;
  aspect?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const v = useMotionValue(defaultValue);
  const [val, setVal] = React.useState(defaultValue);
  React.useEffect(() => v.on("change", (x) => setVal(Math.round(x))), [v]);
  const clip = useTransform(v, (x) => (vertical ? `inset(0 0 ${100 - x}% 0)` : `inset(0 ${100 - x}% 0 0)`));
  const pos = useTransform(v, (x) => `${x}%`);
  const pressed = React.useRef(false);

  const at = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.max(0, Math.min(100, vertical ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100));
  };
  const layer = (src: string | React.ReactNode, label: string) =>
    typeof src === "string" ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ? `${alt}, ${label.toLowerCase()}` : ""} draggable={false} className="size-full object-cover" />
    ) : (
      src
    );

  return (
    <div
      ref={ref}
      data-slot="image-compare"
      className={cn("relative w-full touch-none overflow-hidden rounded-xl border select-none", vertical ? "cursor-ns-resize" : "cursor-ew-resize", className)}
      style={{ aspectRatio: aspect }}
      onPointerDown={(e) => {
        pressed.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        animate(v, at(e), reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.2 });
      }}
      onPointerMove={(e) => (pressed.current || (hover && e.pointerType === "mouse")) && v.set(at(e))}
      onPointerUp={() => (pressed.current = false)}
    >
      <div className="absolute inset-0">{layer(after, afterLabel)}</div>
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
        {layer(before, beforeLabel)}
      </motion.div>
      <motion.span className="pointer-events-none absolute top-3 left-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white backdrop-blur" style={{ opacity: useTransform(v, [0, 15], [0, 1]) }}>
        {beforeLabel}
      </motion.span>
      <motion.span className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-black/55 px-2 py-0.5 text-xs font-medium text-white backdrop-blur" style={{ opacity: useTransform(v, [85, 100], [1, 0]) }}>
        {afterLabel}
      </motion.span>
      <motion.div className={cn("pointer-events-none absolute bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.15)]", vertical ? "inset-x-0 h-0.5 -translate-y-1/2" : "inset-y-0 w-0.5 -translate-x-1/2")} style={vertical ? { top: pos } : { left: pos }} />
      <motion.div
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${beforeLabel.toLowerCase()} and ${afterLabel.toLowerCase()}`}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={val}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 2;
          const back = vertical ? "ArrowUp" : "ArrowLeft";
          const fwd = vertical ? "ArrowDown" : "ArrowRight";
          if (e.key === back) v.set(Math.max(0, v.get() - step));
          else if (e.key === fwd) v.set(Math.min(100, v.get() + step));
          else if (e.key === "Home") animate(v, 0);
          else if (e.key === "End") animate(v, 100);
          else return;
          e.preventDefault();
        }}
        whileFocus={{ scale: 1.1 }}
        className={cn("absolute grid size-9 place-items-center rounded-full border-2 border-white bg-black/40 text-white shadow-lg backdrop-blur outline-none focus-visible:ring-[3px] focus-visible:ring-white/70", vertical ? "left-1/2 -ml-[18px] -mt-[18px]" : "top-1/2 -mt-[18px] -ml-[18px]")}
        style={vertical ? { top: pos } : { left: pos }}
      >
        <svg viewBox="0 0 16 16" className={cn("size-4", vertical && "rotate-90")} fill="currentColor" aria-hidden="true">
          <path d="M6 4L2 8l4 4zM10 4l4 4-4 4z" />
        </svg>
      </motion.div>
    </div>
  );
}

export { ImageCompare };
