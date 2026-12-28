"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DEFAULT_LABELS = ["Terrible", "Bad", "Okay", "Good", "Amazing"];

/**
 * A rating that reacts. Hover previews the score with a word, half stars when
 * `allowHalf` is on, and picking one makes the stars hop in a wave with a
 * little burst on the chosen one. Radio semantics for keyboards.
 */
function StarRating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  count = 5,
  allowHalf = false,
  labels = DEFAULT_LABELS,
  readOnly = false,
  size = 28,
  color = "oklch(0.8 0.16 80)",
  className,
}: {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  count?: number;
  allowHalf?: boolean;
  labels?: string[];
  readOnly?: boolean;
  size?: number;
  color?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [hover, setHover] = React.useState<number | null>(null);
  const [pop, setPop] = React.useState(0);
  const shown = hover ?? value;
  const set = (v: number) => {
    if (readOnly) return;
    const next = v === value ? 0 : v;
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
    if (next) setPop((p) => p + 1);
  };
  const at = (e: React.PointerEvent, i: number) => {
    if (!allowHalf) return i + 1;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1;
  };
  const word = shown ? labels[Math.ceil(shown) - 1] : "";

  return (
    <div data-slot="star-rating" className={cn("inline-flex items-center gap-3", className)}>
      <div
        role="radiogroup"
        aria-label="Rating"
        aria-readonly={readOnly || undefined}
        className="flex"
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (readOnly) return;
          const step = allowHalf ? 0.5 : 1;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") set(Math.min(count, value + step));
          else if (e.key === "ArrowLeft" || e.key === "ArrowDown") set(Math.max(step, value - step));
          else return;
          e.preventDefault();
        }}
      >
        {Array.from({ length: count }, (_, i) => {
          const fill = Math.max(0, Math.min(1, shown - i));
          const checked = Math.ceil(value) === i + 1;
          return (
            <motion.button
              key={`${i}-${pop}`}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${i + 1} star${i ? "s" : ""}${labels[i] ? `, ${labels[i]}` : ""}`}
              tabIndex={readOnly ? -1 : checked || (!value && i === 0) ? 0 : -1}
              disabled={readOnly}
              onPointerMove={(e) => !readOnly && setHover(at(e, i))}
              onClick={(e) => set(allowHalf ? at(e as unknown as React.PointerEvent, i) : i + 1)}
              initial={pop && !reduce && i < Math.ceil(value) ? { y: 0, scale: 1 } : false}
              animate={pop && !reduce && i < Math.ceil(value) ? { y: [0, -8, 0], scale: [1, 1.2, 1] } : { y: 0, scale: hover !== null && Math.ceil(hover) === i + 1 ? 1.15 : 1 }}
              transition={pop && i < Math.ceil(value) ? { duration: 0.45, delay: i * 0.05 } : { type: "spring", visualDuration: 0.2, bounce: 0.4 }}
              className="relative p-0.5 outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-default"
              style={{ width: size + 4, height: size + 4 }}
            >
              <Star size={size} fill="var(--muted)" />
              <span className="absolute inset-0.5 overflow-hidden" style={{ width: `${fill * 100}%`, transition: "width .15s" }}>
                <Star size={size} fill={color} />
              </span>
              <AnimatePresence>
                {pop > 0 && checked && !reduce && (
                  <motion.span key={pop} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                    {Array.from({ length: 6 }, (_, k) => (
                      <motion.span
                        key={k}
                        className="absolute top-1/2 left-1/2 size-1.5 rounded-full"
                        style={{ background: color }}
                        initial={{ x: 0, y: 0 }}
                        animate={{ x: Math.cos((k / 6) * Math.PI * 2) * size * 0.8, y: Math.sin((k / 6) * Math.PI * 2) * size * 0.8 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                      />
                    ))}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence mode="popLayout" initial={false}>
        {word && (
          <motion.span key={word} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="min-w-16 text-sm font-medium text-muted-foreground">
            {word}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function Star({ size, fill }: { size: number; fill: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="block shrink-0">
      <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill={fill} strokeLinejoin="round" />
    </svg>
  );
}

export { StarRating };
