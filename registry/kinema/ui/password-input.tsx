"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const RULES = [
  { id: "len", label: "At least 10 characters", test: (s: string) => s.length >= 10 },
  { id: "case", label: "Upper and lower case", test: (s: string) => /[a-z]/.test(s) && /[A-Z]/.test(s) },
  { id: "num", label: "A number", test: (s: string) => /\d/.test(s) },
  { id: "sym", label: "A symbol", test: (s: string) => /[^A-Za-z0-9]/.test(s) },
];

/**
 * A password field with a show / hide eye that blinks shut, a caps-lock
 * warning, and a checklist where each rule ticks as you meet it.
 */
function PasswordInput({ value: valueProp, onValueChange, label = "Password", rules = true, autoComplete = "new-password", className }: { value?: string; onValueChange?: (v: string) => void; label?: string; rules?: boolean; autoComplete?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState("");
  const value = valueProp ?? inner;
  const [show, setShow] = React.useState(false);
  const [caps, setCaps] = React.useState(false);
  const set = (v: string) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.25, bounce: 0.35 };

  return (
    <div data-slot="password-input" className={cn("grid w-full max-w-sm gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex h-11 items-center rounded-xl border bg-background focus-within:ring-2 focus-within:ring-ring">
        <input id={id} type={show ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={(e) => set(e.target.value)} onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))} onKeyDown={(e) => setCaps(e.getModifierState("CapsLock"))} aria-describedby={rules ? `${id}-rules` : undefined} className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none" />
        <button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow((s) => !s)} className="mr-1 grid size-9 place-items-center rounded-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <motion.circle cx="12" cy="12" r="3" initial={false} animate={{ scaleY: show ? 1 : 0.1, opacity: show ? 1 : 0.4 }} transition={spring} style={{ originX: "12px", originY: "12px" }} />
            <motion.path d="M4 4l16 16" initial={false} animate={{ pathLength: show ? 0 : 1 }} transition={spring} />
          </svg>
        </button>
      </div>
      <AnimatePresence>{caps && <motion.p role="status" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-xs font-medium text-amber-600">Caps Lock is on</motion.p>}</AnimatePresence>
      {rules && (
        <ul id={`${id}-rules`} className="grid grid-cols-2 gap-1.5 text-xs" aria-label="Password rules">
          {RULES.map((r) => {
            const ok = r.test(value);
            return (
              <li key={r.id} className={cn("flex items-center gap-1.5 transition-colors", ok ? "text-foreground" : "text-muted-foreground")}>
                <span className={cn("grid size-4 place-items-center rounded-full transition-colors", ok ? "bg-emerald-500 text-white" : "bg-muted")}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={String(ok)} initial={reduce ? false : { scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={spring}>{ok ? <Check className="size-2.5" strokeWidth={4} /> : <X className="size-2.5 text-muted-foreground" strokeWidth={3} />}</motion.span>
                  </AnimatePresence>
                </span>
                {r.label}<span className="sr-only">{ok ? ", done" : ", not yet"}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { PasswordInput };
