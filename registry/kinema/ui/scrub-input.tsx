"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const decimalsOf = (n: number) => (String(n).split(".")[1] ?? "").length;

/**
 * A number field you can drag. Grab the label and slide left or right to
 * change the value, like in Figma. The pointer is locked while you drag, so
 * you never run out of screen. Hold Shift for big steps, Alt for fine ones.
 * Typing, arrow keys and the mouse wheel (while focused) work too.
 */
function ScrubInput({
  label,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  /** Pixels of drag per step. */
  sensitivity = 4,
  unit,
  className,
  disabled,
}: {
  label: React.ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  sensitivity?: number;
  unit?: string;
  className?: string;
  disabled?: boolean;
}) {
  const reduce = useReducedMotion();
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const [draft, setDraft] = React.useState<string | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [nudge, setNudge] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const acc = React.useRef(0);
  const start = React.useRef(0);
  const id = React.useId();
  const places = decimalsOf(step);

  const commit = (n: number) => {
    const snapped = Math.round(n / step) * step;
    setValue(Number(clamp(snapped, min, max).toFixed(places)));
  };
  const factor = (e: { shiftKey: boolean; altKey: boolean }) => (e.shiftKey ? 10 : e.altKey ? 0.1 : 1);
  const atEdge = (n: number) => n <= min || n >= max;

  const onPointerDown = (e: React.PointerEvent<HTMLLabelElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    acc.current = 0;
    start.current = value;
    setDragging(true);
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    // Pointer lock gives endless travel on desktop; touch just uses the capture.
    if (e.pointerType === "mouse") el.requestPointerLock?.()?.catch?.(() => {});
  };
  const onPointerMove = (e: React.PointerEvent<HTMLLabelElement>) => {
    if (!dragging) return;
    acc.current += e.movementX || 0;
    const next = start.current + (acc.current / sensitivity) * step * factor(e);
    const clamped = clamp(next, min, max);
    // Rubber band past the limits so you feel the edge.
    setNudge(next !== clamped ? Math.max(-8, Math.min(8, (next - clamped) / step)) : 0);
    commit(next);
  };
  const end = () => {
    if (!dragging) return;
    setDragging(false);
    setNudge(0);
    if (document.pointerLockElement) document.exitPointerLock();
    inputRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const k = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (k !== undefined) {
      e.preventDefault();
      setDraft(null);
      commit(value + k * step * factor(e));
    } else if (e.key === "Home" && Number.isFinite(min)) {
      e.preventDefault();
      commit(min);
    } else if (e.key === "End" && Number.isFinite(max)) {
      e.preventDefault();
      commit(max);
    } else if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    } else if (e.key === "Escape") {
      setDraft(null);
      (e.target as HTMLInputElement).blur();
    }
  };

  React.useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (document.activeElement !== el) return;
      e.preventDefault();
      commit(value + (e.deltaY < 0 ? 1 : -1) * step * factor(e));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  });

  const shown = draft ?? value.toFixed(places);
  const pct = Number.isFinite(min) && Number.isFinite(max) ? ((value - min) / (max - min)) * 100 : null;

  return (
    <div
      data-slot="scrub-input"
      data-dragging={dragging || undefined}
      className={cn(
        "group relative flex h-10 items-center overflow-hidden rounded-md border bg-background text-sm transition-[box-shadow,border-color]",
        "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25 data-[dragging]:border-ring data-[dragging]:ring-[3px] data-[dragging]:ring-ring/25",
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      {pct !== null && (
        <motion.span
          aria-hidden="true"
          data-slot="scrub-input-fill"
          className="absolute inset-y-0 left-0 bg-foreground/[0.04]"
          animate={{ width: `${pct}%` }}
          transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.2, bounce: 0 }}
        />
      )}
      <label
        htmlFor={id}
        data-slot="scrub-input-handle"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        className="relative flex h-full shrink-0 cursor-ew-resize touch-none items-center gap-2 border-r px-3 text-muted-foreground select-none hover:text-foreground"
      >
        <span className="font-medium">{label}</span>
        <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              className="w-px rounded-full bg-current"
              animate={{ height: dragging ? [4, i % 2 ? 12 : 7, 4] : i === 2 ? 9 : 5, opacity: dragging ? 1 : 0.5 }}
              transition={dragging && !reduce ? { duration: 0.5, repeat: Infinity, delay: i * 0.06 } : { duration: 0.2 }}
            />
          ))}
        </span>
      </label>
      <motion.div className="relative flex min-w-0 flex-1 items-center" animate={{ x: nudge * 1.5 }} transition={{ type: "spring", visualDuration: 0.25, bounce: 0.5 }}>
        <input
          ref={inputRef}
          id={id}
          role="spinbutton"
          inputMode="decimal"
          autoComplete="off"
          aria-valuenow={value}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          disabled={disabled}
          value={shown}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft !== null) {
              const n = Number(draft.replace(/[^\d.\-]/g, ""));
              if (Number.isFinite(n) && draft.trim() !== "") commit(n);
              setDraft(null);
            }
          }}
          onKeyDown={onKeyDown}
          className={cn("h-full w-full min-w-0 bg-transparent px-3 font-medium tabular-nums outline-none", atEdge(value) && dragging && "text-muted-foreground")}
        />
        {unit && <span className="pr-3 text-muted-foreground">{unit}</span>}
      </motion.div>
    </div>
  );
}

export { ScrubInput };
