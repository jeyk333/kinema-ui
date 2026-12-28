"use client";

import * as React from "react";
import { animate, motion, useAnimate, useMotionValue, useTransform } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Phase = "idle" | "holding" | "done";

/**
 * A button for actions you shouldn't trigger by accident. Press and hold
 * (mouse, touch, Space or Enter) until the fill completes. Let go early and it
 * springs back with a small shake. Safer than a confirm dialog, and faster.
 */
function HoldToConfirm({
  children = "Hold to delete",
  doneLabel = "Deleted",
  duration = 1500,
  onConfirm,
  variant = "destructive",
  resetAfter = 2000,
  className,
  disabled,
}: {
  children?: React.ReactNode;
  doneLabel?: React.ReactNode;
  /** How long to hold, in ms. */
  duration?: number;
  onConfirm?: () => void;
  variant?: "destructive" | "default";
  /** Return to idle after this many ms. 0 stays done. */
  resetAfter?: number;
  className?: string;
  disabled?: boolean;
}) {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [scope, animateEl] = useAnimate<HTMLButtonElement>();
  const anim = React.useRef<ReturnType<typeof animate> | null>(null);
  const clip = useTransform(progress, (p) => `inset(0 ${100 - p * 100}% 0 0)`);
  const ring = useTransform(progress, (p) => p);

  const start = () => {
    if (disabled || phase !== "idle") return;
    setPhase("holding");
    anim.current?.stop();
    anim.current = animate(progress, 1, {
      duration: (duration / 1000) * (1 - progress.get()),
      ease: "linear",
      onComplete: () => {
        setPhase("done");
        onConfirm?.();
        navigator.vibrate?.(30);
      },
    });
  };
  const cancel = () => {
    if (phase !== "holding") return;
    anim.current?.stop();
    setPhase("idle");
    if (progress.get() > 0.08 && !reduce && scope.current) animateEl(scope.current, { x: [0, -5, 5, -3, 3, 0] }, { duration: 0.35 });
    animate(progress, 0, { type: "spring", visualDuration: 0.35, bounce: 0 });
  };

  React.useEffect(() => {
    if (phase !== "done" || !resetAfter) return;
    const t = setTimeout(() => {
      setPhase("idle");
      animate(progress, 0, { duration: 0.3 });
    }, resetAfter);
    return () => clearTimeout(t);
  }, [phase, resetAfter, progress]);

  const tone = variant === "destructive" ? "bg-destructive text-white" : "bg-primary text-primary-foreground";

  return (
    <motion.button
      type="button"
      data-slot="hold-to-confirm"
      data-phase={phase}
      disabled={disabled}
      aria-label={typeof children === "string" ? `${children}. Press and hold to confirm.` : undefined}
      aria-live="polite"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") cancel();
      }}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      ref={scope}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative inline-flex h-11 touch-none items-center justify-center overflow-hidden rounded-full border px-6 text-sm font-medium select-none",
        "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50",
        variant === "destructive" ? "border-destructive/30 text-destructive" : "text-foreground",
        className
      )}
    >
      <span className="relative inline-flex items-center gap-2">
        <HoldRing progress={ring} done={phase === "done"} />
        {phase === "done" ? doneLabel : children}
      </span>
      {/* Filled copy revealed left to right, so the label colour flips exactly at the edge. */}
      <motion.span aria-hidden="true" className={cn("absolute inset-0 flex items-center justify-center", tone)} style={{ clipPath: clip }}>
        <span className="inline-flex items-center gap-2">
          <HoldRing progress={ring} done={phase === "done"} inverted />
          {phase === "done" ? doneLabel : children}
        </span>
      </motion.span>
    </motion.button>
  );
}

function HoldRing({ progress, done, inverted }: { progress: ReturnType<typeof useMotionValue<number>>; done: boolean; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="size-4 shrink-0" aria-hidden="true">
      {done ? (
        <motion.path d="M5 10.5l3.2 3L15 6.5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
      ) : (
        <>
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeOpacity={inverted ? 0.35 : 0.25} strokeWidth="2" />
          <motion.circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ pathLength: progress, rotate: -90, transformOrigin: "center" }} />
        </>
      )}
    </svg>
  );
}

export { HoldToConfirm };
