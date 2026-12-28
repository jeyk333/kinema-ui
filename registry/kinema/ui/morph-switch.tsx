"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A switch whose thumb squashes as it travels and whose icon morphs between
 * states (a cross into a tick). Press and hold stretches the thumb, like iOS.
 */
function MorphSwitch({ checked: checkedProp, defaultChecked = false, onCheckedChange, label, size = "md", disabled, className, "aria-label": ariaLabel }: { "aria-label"?: string; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (c: boolean) => void; label?: string; size?: "sm" | "md" | "lg"; disabled?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultChecked);
  const on = checkedProp ?? inner;
  const [press, setPress] = React.useState(false);
  const d = { sm: { w: 40, h: 24 }, md: { w: 52, h: 30 }, lg: { w: 64, h: 36 } }[size];
  const t = d.h - 6;
  const set = (v: boolean) => { if (checkedProp === undefined) setInner(v); onCheckedChange?.(v); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 500, damping: 30 };
  return (
    <label data-slot="morph-switch" className={cn("inline-flex cursor-pointer items-center gap-3 text-sm", disabled && "cursor-not-allowed opacity-50", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => set(!on)}
        onPointerDown={() => setPress(true)}
        onPointerUp={() => setPress(false)}
        onPointerLeave={() => setPress(false)}
        className={cn("relative shrink-0 rounded-full outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", on ? "bg-emerald-500" : "bg-muted-foreground/30")}
        style={{ width: d.w, height: d.h }}
      >
        <motion.span
          className="absolute top-[3px] grid place-items-center rounded-full bg-white shadow-md"
          style={{ height: t }}
          animate={{ width: press ? t + 8 : t, left: on ? d.w - (press ? t + 8 : t) - 3 : 3 }}
          transition={spring}
        >
          <svg viewBox="0 0 24 24" className="size-[55%]" aria-hidden="true">
            <motion.path fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={on ? "stroke-emerald-500" : "stroke-muted-foreground/60"} animate={{ d: on ? "M5 12.5 L10 17.5 L19 7" : "M6 6 L12 12 L18 18" }} transition={spring} />
            <motion.path fill="none" strokeWidth={3} strokeLinecap="round" className="stroke-muted-foreground/60" animate={{ d: on ? "M19 7 L19 7" : "M18 6 L6 18", opacity: on ? 0 : 1 }} transition={spring} />
          </svg>
        </motion.span>
      </button>
      {label && <span>{label}</span>}
    </label>
  );
}

export { MorphSwitch };
