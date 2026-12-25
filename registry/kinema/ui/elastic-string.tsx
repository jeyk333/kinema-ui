"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * A line you can pluck. Move across it and it bends after your pointer, then
 * twangs back with a damped wobble. Use it as a divider people want to play
 * with. With Reduce Motion it is a plain rule.
 */
function ElasticString({ height = 120, stroke = 2, className }: { height?: number; stroke?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const pathRef = React.useRef<SVGPathElement>(null);
  const [w, setW] = React.useState(600);
  const s = React.useRef({ y: 0, v: 0, x: 0.5, held: false, target: 0, raf: 0 });
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const mid = height / 2;
  const draw = React.useCallback(() => {
    const st = s.current;
    const cx = st.x * w;
    pathRef.current?.setAttribute("d", `M0,${mid} Q${cx},${mid + st.y * 2} ${w},${mid}`);
  }, [w, mid]);
  const loop = React.useCallback(() => {
    const st = s.current;
    cancelAnimationFrame(st.raf);
    const tick = () => {
      if (st.held) st.y += (st.target - st.y) * 0.35;
      else {
        st.v += -st.y * 0.12;
        st.v *= 0.9;
        st.y += st.v;
      }
      draw();
      if (st.held || Math.abs(st.y) > 0.1 || Math.abs(st.v) > 0.1) st.raf = requestAnimationFrame(tick);
      else { st.y = 0; draw(); }
    };
    st.raf = requestAnimationFrame(tick);
  }, [draw]);
  React.useEffect(() => { draw(); }, [draw]);
  React.useEffect(() => () => cancelAnimationFrame(s.current.raf), []);
  return (
    <div
      ref={ref}
      data-slot="elastic-string"
      aria-hidden="true"
      className={cn("relative w-full touch-pan-y text-foreground", className)}
      style={{ height }}
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        const st = s.current;
        const y = e.clientY - r.top - mid;
        // Only grab when the pointer crosses near the line.
        if (!st.held && Math.abs(y) > 18) return;
        st.held = Math.abs(y) < mid - 4;
        st.x = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width));
        st.target = y / 2;
        if (!st.held) st.v = 0;
        loop();
      }}
      onPointerLeave={() => { s.current.held = false; loop(); }}
    >
      <svg width={w} height={height} className="overflow-visible">
        <path ref={pathRef} d={`M0,${mid} Q${w / 2},${mid} ${w},${mid}`} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" />
      </svg>
    </div>
  );
}

export { ElasticString };
