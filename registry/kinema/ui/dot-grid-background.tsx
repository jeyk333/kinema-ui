"use client";

import * as React from "react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A dot grid that reacts to the pointer: dots near it swell and light up,
 * and are gently pushed away, then spring back. Drawn on canvas so it
 * handles thousands of dots. Children sit on top.
 */
function DotGridBackground({ children, gap = 22, radius = 140, color, className }: { children?: React.ReactNode; gap?: number; radius?: number; color?: string; className?: string }) {
  const reduce = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const cv = React.useRef<HTMLCanvasElement>(null);
  const ptr = React.useRef({ x: -9999, y: -9999, active: false });
  React.useEffect(() => {
    const el = box.current!, c = cv.current!, g = c.getContext("2d")!;
    let raf = 0, w = 0, h = 0;
    let dots: { x: number; y: number; ox: number; oy: number; s: number }[] = [];
    const ink = color ?? getComputedStyle(el).color;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth; h = el.clientHeight;
      c.width = w * dpr; c.height = h * dpr; c.style.width = w + "px"; c.style.height = h + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) dots.push({ x, y, ox: 0, oy: 0, s: 0 });
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = ink;
      const { x: px, y: py, active } = ptr.current;
      for (const d of dots) {
        const dx = d.x - px, dy = d.y - py, dist = Math.hypot(dx, dy);
        const k = active && !reduce ? Math.max(0, 1 - dist / radius) : 0;
        const tx = dist ? (dx / dist) * k * 10 : 0, ty = dist ? (dy / dist) * k * 10 : 0;
        d.ox += (tx - d.ox) * 0.15; d.oy += (ty - d.oy) * 0.15; d.s += (k - d.s) * 0.15;
        g.globalAlpha = 0.18 + d.s * 0.7;
        g.beginPath();
        g.arc(d.x + d.ox, d.y + d.oy, 1.1 + d.s * 2, 0, Math.PI * 2);
        g.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [gap, radius, color, reduce]);

  return (
    <div
      ref={box}
      data-slot="dot-grid-background"
      className={cn("relative isolate overflow-hidden text-foreground", className)}
      onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); ptr.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true }; }}
      onPointerLeave={() => { ptr.current.active = false; }}
    >
      <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  );
}

export { DotGridBackground };
