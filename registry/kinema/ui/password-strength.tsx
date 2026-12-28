"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Rule = { id: string; label: string; test: (v: string) => boolean };

const DEFAULT_RULES: Rule[] = [
  { id: "len", label: "12 or more characters", test: (v) => v.length >= 12 },
  { id: "case", label: "Upper and lower case", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { id: "num", label: "A number", test: (v) => /\d/.test(v) },
  { id: "sym", label: "A symbol", test: (v) => /[^\w\s]/.test(v) },
];
const LEVELS = [
  { label: "Too weak", color: "oklch(0.64 0.2 25)" },
  { label: "Weak", color: "oklch(0.7 0.17 50)" },
  { label: "Fair", color: "oklch(0.78 0.15 85)" },
  { label: "Good", color: "oklch(0.7 0.15 150)" },
  { label: "Strong", color: "oklch(0.62 0.15 160)" },
];

/**
 * A password field that coaches instead of scolds. The meter fills and shifts
 * colour as rules tick off one by one, a show/hide eye morphs, and Caps Lock
 * gets a gentle warning. Bring your own rules.
 */
function PasswordStrength({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  rules = DEFAULT_RULES,
  label = "Password",
  placeholder = "Create a password",
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  rules?: Rule[];
  label?: string;
  placeholder?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [show, setShow] = React.useState(false);
  const [caps, setCaps] = React.useState(false);
  const id = React.useId();
  const passed = rules.filter((r) => r.test(value));
  const score = value ? Math.min(LEVELS.length - 1, Math.round((passed.length / rules.length) * (LEVELS.length - 1))) : 0;
  const level = LEVELS[score];

  return (
    <div data-slot="password-strength" className={cn("grid w-full gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          autoComplete="new-password"
          placeholder={placeholder}
          aria-describedby={`${id}-meter ${id}-rules`}
          onChange={(e) => {
            if (valueProp === undefined) setInner(e.target.value);
            onValueChange?.(e.target.value);
          }}
          onKeyUp={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}
          onKeyDown={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}
          className="h-10 w-full rounded-md border bg-background pr-10 pl-3 text-sm outline-none transition-[box-shadow,border-color] placeholder:text-muted-foreground focus:border-ring focus:ring-[3px] focus:ring-ring/25"
        />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <motion.circle cx="12" cy="12" r="3" animate={{ scale: show ? 1 : 0.6, opacity: show ? 1 : 0.5 }} />
            <motion.path d="M4 4l16 16" initial={false} animate={{ pathLength: show ? 0 : 1 }} transition={{ duration: reduce ? 0 : 0.2 }} />
          </svg>
        </button>
      </div>
      <AnimatePresence>
        {caps && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-xs text-warning" role="status">
            Caps Lock is on.
          </motion.p>
        )}
      </AnimatePresence>
      <div id={`${id}-meter`} className="flex items-center gap-3" aria-live="polite">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {LEVELS.slice(1).map((_, i) => (
            <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <motion.span className="block h-full rounded-full" initial={false} animate={{ width: value && score > i ? "100%" : "0%", backgroundColor: level.color }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.1, delay: reduce ? 0 : i * 0.04 }} />
            </span>
          ))}
        </div>
        <span className="w-16 text-right text-xs font-medium" style={{ color: value ? level.color : undefined }}>
          {value ? level.label : ""}
        </span>
      </div>
      <ul id={`${id}-rules`} className="grid gap-1 text-xs sm:grid-cols-2">
        {rules.map((r) => {
          const ok = r.test(value);
          return (
            <li key={r.id} className={cn("flex items-center gap-1.5 transition-colors", ok ? "text-foreground" : "text-muted-foreground")}>
              <span className={cn("grid size-4 place-items-center rounded-full border transition-colors", ok && "border-transparent bg-success text-white")}>
                <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <motion.path d="M2.5 6.2l2.3 2.3 4.7-5" initial={false} animate={{ pathLength: ok ? 1 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }} />
                </svg>
              </span>
              <span>
                {r.label}
                <span className="sr-only">{ok ? ", done" : ", not yet"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { PasswordStrength };
export type { Rule as PasswordRule };
