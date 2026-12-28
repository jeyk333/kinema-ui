"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Type, press Enter or comma, and the text pops into a chip. Paste a list and
 * it splits itself. Backspace on empty highlights the last chip, a second
 * Backspace removes it. Duplicates shake instead of being added.
 */
function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  placeholder = "Add a tag…",
  max,
  suggestions = [],
  validate,
  className,
  "aria-label": ariaLabel = "Tags",
}: {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  placeholder?: string;
  max?: number;
  /** Shown as quick-add chips under the field. */
  suggestions?: string[];
  /** Return an error message to reject a tag. */
  validate?: (tag: string) => string | null;
  className?: string;
  "aria-label"?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const tags = valueProp ?? inner;
  const set = (v: string[]) => {
    if (!valueProp) setInner(v);
    onValueChange?.(v);
  };
  const [draft, setDraft] = React.useState("");
  const [armed, setArmed] = React.useState(false);
  const [shake, setShake] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const full = max !== undefined && tags.length >= max;

  const add = (raw: string[]) => {
    let next = [...tags];
    for (const r of raw) {
      const t = r.trim();
      if (!t) continue;
      const dup = next.find((x) => x.toLowerCase() === t.toLowerCase());
      if (dup) {
        setShake(dup);
        setTimeout(() => setShake(null), 400);
        continue;
      }
      const err = validate?.(t);
      if (err) {
        setError(err);
        continue;
      }
      if (max !== undefined && next.length >= max) break;
      next = [...next, t];
    }
    if (next.length !== tags.length) {
      set(next);
      setError(null);
    }
    setDraft("");
  };
  const remove = (t: string) => {
    set(tags.filter((x) => x !== t));
    setArmed(false);
    inputRef.current?.focus();
  };

  return (
    <div data-slot="tag-input" className={cn("w-full", className)}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn("flex min-h-10 w-full cursor-text flex-wrap items-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-sm transition-[box-shadow,border-color] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25", error && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20")}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {tags.map((t, i) => {
            const last = i === tags.length - 1;
            return (
              <motion.span
                key={t}
                layout
                initial={reduce ? false : { opacity: 0, scale: 0.5, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0, x: shake === t ? [0, -5, 5, -3, 3, 0] : 0 }}
                exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.12 } }}
                transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4, x: { duration: 0.35 } }}
                className={cn("inline-flex h-7 items-center gap-1 rounded-md bg-muted pr-1 pl-2 text-xs font-medium", last && armed && "bg-destructive/15 text-destructive ring-1 ring-destructive/40")}
              >
                {t}
                <button type="button" aria-label={`Remove ${t}`} onClick={(e) => (e.stopPropagation(), remove(t))} className="grid size-4 place-items-center rounded text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
                  <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M3 3l6 6M9 3l-6 6" />
                  </svg>
                </button>
              </motion.span>
            );
          })}
        </AnimatePresence>
        <input
          ref={inputRef}
          value={draft}
          disabled={full}
          aria-label={ariaLabel}
          aria-invalid={!!error}
          aria-describedby={error ? `${ariaLabel}-err` : undefined}
          placeholder={full ? `Up to ${max}` : tags.length ? "" : placeholder}
          onChange={(e) => {
            const v = e.target.value;
            setArmed(false);
            setError(null);
            if (/[,\n]/.test(v)) add(v.split(/[,\n]/));
            else setDraft(v);
          }}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (/[,\n\t]/.test(text)) {
              e.preventDefault();
              add(text.split(/[,\n\t]/));
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Tab") {
              if (draft.trim()) {
                e.preventDefault();
                add([draft]);
              }
            } else if (e.key === "Backspace" && !draft && tags.length) {
              if (armed) remove(tags[tags.length - 1]);
              else setArmed(true);
            } else if (e.key === "Escape") setArmed(false);
          }}
          onBlur={() => {
            setArmed(false);
            if (draft.trim()) add([draft]);
          }}
          className="h-7 min-w-24 flex-1 bg-transparent px-1 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>
      <div className="mt-1.5 flex min-h-5 flex-wrap items-center gap-1.5 text-xs">
        {error ? (
          <span id={`${ariaLabel}-err`} className="text-destructive" role="alert">
            {error}
          </span>
        ) : (
          suggestions
            .filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase()))
            .slice(0, 6)
            .map((s) => (
              <button key={s} type="button" disabled={full} onClick={() => add([s])} className="rounded-full border border-dashed px-2 py-0.5 text-muted-foreground outline-none hover:border-solid hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50">
                + {s}
              </button>
            ))
        )}
        {max !== undefined && <span className="ml-auto text-muted-foreground tabular-nums">{tags.length}/{max}</span>}
      </div>
    </div>
  );
}

export { TagInput };
