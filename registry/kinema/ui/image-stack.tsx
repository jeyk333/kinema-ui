"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type StackPhoto = { id: string; src?: string; color?: string; alt: string; caption?: string };

/**
 * A messy pile of photos that spreads into a fan on hover or focus, each one
 * lifting as you point at it. Click a photo to bring it to the top.
 */
function ImageStack({ photos, width = 200, className }: { photos: StackPhoto[]; width?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [order, setOrder] = React.useState(photos.map((p) => p.id));
  const [open, setOpen] = React.useState(false);
  const [hi, setHi] = React.useState<string | null>(null);
  const n = order.length;
  const box = React.useRef<HTMLDivElement>(null);
  const [cw, setCw] = React.useState(width * 2.4);
  React.useEffect(() => {
    const ro = new ResizeObserver(([e]) => setCw(e.contentRect.width));
    ro.observe(box.current!);
    return () => { ro.disconnect(); };
  }, []);
  const gap = Math.max(12, Math.min(width * 0.38, (cw - width - 16) / Math.max(1, n - 1)));
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.45, bounce: 0.25 };
  const h = width * 1.2;

  return (
    <div
      ref={box}
      data-slot="image-stack"
      className={cn("relative mx-auto max-w-full", className)}
      style={{ width: width * 2.4, height: h + 40 }}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => { setOpen(false); setHi(null); }}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      {order.map((pid, i) => {
        const p = photos.find((x) => x.id === pid)!;
        const depth = n - 1 - i;
        const mid = (n - 1) / 2;
        const restRot = [-6, 4, -2, 7, -4][i % 5];
        const fanX = (i - mid) * gap;
        const fanRot = (i - mid) * 7;
        return (
          <motion.button
            key={pid}
            type="button"
            aria-label={`${p.alt}${depth === 0 ? " (on top)" : ". Bring to top"}`}
            onClick={() => setOrder((o) => [...o.filter((x) => x !== pid), pid])}
            onPointerEnter={() => setHi(pid)}
            animate={{ x: open ? fanX : (i % 2 ? 4 : -4), y: open ? (hi === pid ? -18 : Math.abs(i - mid) * 6) : 0, rotate: open ? fanRot : restRot, scale: hi === pid ? 1.05 : 1 }}
            transition={spring}
            className="absolute left-1/2 top-4 overflow-hidden rounded-xl border-4 border-white bg-white shadow-[0_8px_24px_rgba(0,0,0,.18)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ width, height: h, marginLeft: -width / 2, zIndex: hi === pid ? 50 : i }}
          >
            <span className="block h-[85%] w-full" style={{ background: p.src ? `center/cover url(${p.src})` : p.color }} role="img" aria-hidden="true" />
            <span className="block truncate px-1 pt-1 text-center font-[cursive] text-xs text-neutral-700">{p.caption ?? p.alt}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export { ImageStack };
