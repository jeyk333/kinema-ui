"use client";

import * as React from "react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A night sky on canvas: stars at three depths twinkle and drift with the
 * pointer for parallax, and now and then a shooting star crosses. Seeded, so
 * the sky is the same on every load.
 */
function Starfield({ children, density = 1, shooting = true, className }: { children?: React.ReactNode; density?: number; shooting?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const cv = React.useRef<HTMLCanvasElement>(null);
  const ptr = React.useRef({ x: 0, y: 0 });
  React.useEffect(() => {
    const el = box.current!, c = cv.current!, g = c.getContext("2d")!;
    let raf = 0, w = 0, h = 0, seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    let stars: { x: number; y: number; z: number; r: number; tw: number }[] = [];
    let shot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let next = 2000;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth; h = el.clientHeight;
      c.width = w * dpr; c.height = h * dpr; c.style.width = w + "px"; c.style.height = h + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7;
      stars = Array.from({ length: Math.round((w * h) / 2500 * density) }, () => ({ x: rnd() * w, y: rnd() * h, z: 1 + Math.floor(rnd() * 3), r: 0.4 + rnd() * 1.1, tw: rnd() * Math.PI * 2 }));
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    let last = performance.now();
    const draw = (now: number) => {
      const dt = now - last; last = now;
      g.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = reduce ? 0.7 : 0.45 + Math.sin(now / 700 + s.tw) * 0.35;
        const ox = reduce ? 0 : ptr.current.x * s.z * 6, oy = reduce ? 0 : ptr.current.y * s.z * 6;
        g.globalAlpha = Math.max(0.1, a);
        g.fillStyle = "#fff";
        g.beginPath(); g.arc((s.x + ox + w) % w, (s.y + oy + h) % h, s.r * (s.z / 2), 0, Math.PI * 2); g.fill();
      }
      if (shooting && !reduce) {
        next -= dt;
        if (!shot && next <= 0) { shot = { x: rnd() * w * 0.7, y: rnd() * h * 0.3, vx: 0.6 + rnd() * 0.4, vy: 0.25 + rnd() * 0.2, life: 1 }; next = 4000 + rnd() * 5000; }
        if (shot) {
          const tail = 80;
          const grad = g.createLinearGradient(shot.x, shot.y, shot.x - shot.vx * tail, shot.y - shot.vy * tail);
          grad.addColorStop(0, `rgba(255,255,255,${shot.life})`); grad.addColorStop(1, "rgba(255,255,255,0)");
          g.globalAlpha = 1; g.strokeStyle = grad; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(shot.x, shot.y); g.lineTo(shot.x - shot.vx * tail, shot.y - shot.vy * tail); g.stroke();
          shot.x += shot.vx * dt * 0.8; shot.y += shot.vy * dt * 0.8; shot.life -= dt / 1200;
          if (shot.life <= 0 || shot.x > w) shot = null;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [density, shooting, reduce]);

  return (
    <div ref={box} data-slot="starfield" className={cn("relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_bottom,#1b2440,#05070f)] text-white", className)} onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); ptr.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }; }}>
      <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  );
}

export { Starfield };
