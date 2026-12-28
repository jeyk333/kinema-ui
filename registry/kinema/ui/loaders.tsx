"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type LoaderVariant = "dots" | "bars" | "ring" | "pulse" | "orbit" | "wave";

/**
 * Six small loading indicators that share one size and colour API: bouncing
 * dots, equaliser bars, a spinning ring, a pulse, orbiting dots and a wave.
 * With Reduce Motion they become a gentle opacity fade.
 */
function Loader({ variant = "dots", size = 24, label = "Loading", className }: { variant?: LoaderVariant; size?: number; label?: string; className?: string }) {
  const reduce = useReducedMotion();
  const s = size;
  const fade = { animate: { opacity: [0.35, 1, 0.35] }, transition: { duration: 1.4, repeat: Infinity } };
  const body = () => {
    if (reduce) return <motion.span className="block rounded-full bg-current" style={{ width: s / 2, height: s / 2 }} {...fade} />;
    switch (variant) {
      case "dots":
        return <span className="flex items-center gap-[15%]" style={{ width: s, height: s }}>{[0, 1, 2].map((i) => <motion.span key={i} className="block flex-1 rounded-full bg-current" style={{ aspectRatio: 1 }} animate={{ y: [0, -s * 0.25, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }} />)}</span>;
      case "bars":
        return <span className="flex items-center gap-[10%]" style={{ width: s, height: s }}>{[0, 1, 2, 3].map((i) => <motion.span key={i} className="block flex-1 rounded-full bg-current" animate={{ height: ["30%", "100%", "30%"] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }} />)}</span>;
      case "ring":
        return <motion.svg viewBox="0 0 24 24" width={s} height={s} animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth="3" /><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></motion.svg>;
      case "pulse":
        return <span className="relative grid place-items-center" style={{ width: s, height: s }}>{[0, 1].map((i) => <motion.span key={i} className="absolute inset-0 rounded-full bg-current" animate={{ scale: [0, 1], opacity: [0.6, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.7, ease: "easeOut" }} />)}<span className="size-1/4 rounded-full bg-current" /></span>;
      case "orbit":
        return <motion.span className="relative block" style={{ width: s, height: s }} animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}>{[0, 1, 2].map((i) => <span key={i} className="absolute left-1/2 top-0 block rounded-full bg-current" style={{ width: s / 5, height: s / 5, marginLeft: -s / 10, transformOrigin: `50% ${s / 2}px`, transform: `rotate(${i * 120}deg)`, opacity: 1 - i * 0.3 }} />)}</motion.span>;
      case "wave":
        return <svg viewBox="0 0 40 20" width={s * 1.6} height={s * 0.8}><motion.path fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" animate={{ d: ["M2 10 Q 11 2, 20 10 T 38 10", "M2 10 Q 11 18, 20 10 T 38 10", "M2 10 Q 11 2, 20 10 T 38 10"] }} transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }} /></svg>;
    }
  };
  return (
    <span data-slot="loader" role="status" aria-label={label} className={cn("inline-grid place-items-center text-primary", className)}>
      {body()}
    </span>
  );
}

export { Loader };
