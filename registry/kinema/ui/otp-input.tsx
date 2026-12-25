"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * One-time code field. A single real input sits over the boxes, so paste,
 * SMS autofill (autocomplete="one-time-code"), undo and screen readers all
 * work natively. Digits pop in, the active box shows a blinking caret, and
 * `onComplete` fires when every box is filled.
 */
export function OtpInput({
  length = 6,
  value: valueProp,
  onChange,
  onComplete,
  pattern = "digits",
  groupSize,
  invalid,
  disabled,
  autoFocus,
  className,
  "aria-label": ariaLabel = "One-time code",
}: {
  length?: number;
  value?: string;
  onChange?: (v: string) => void;
  onComplete?: (v: string) => void;
  /** "digits" for 0-9, "alphanumeric" for letters too. */
  pattern?: "digits" | "alphanumeric";
  /** Put a dash after every N boxes, e.g. 3 for 123-456. */
  groupSize?: number;
  invalid?: boolean;
  disabled?: boolean;
  /** Focus the code field on mount. */
  autoFocus?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const [inner, setInner] = React.useState("");
  const value = valueProp ?? inner;
  const [focused, setFocused] = React.useState(false);
  const [sel, setSel] = React.useState(0);
  const ref = React.useRef<HTMLInputElement>(null);
  const re = pattern === "digits" ? /[^0-9]/g : /[^a-zA-Z0-9]/g;

  const update = (raw: string) => {
    const next = raw.replace(re, "").slice(0, length).toUpperCase();
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
    if (next.length === length && value.length !== length) onComplete?.(next);
  };

  const syncSel = () => setSel(Math.min(ref.current?.selectionStart ?? value.length, length - 1));

  return (
    <div data-slot="otp-input" className={cn("relative inline-flex items-center gap-2", disabled && "opacity-50", className)}>
      <input
        ref={ref}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        inputMode={pattern === "digits" ? "numeric" : "text"}
        autoComplete="one-time-code"
        maxLength={length}
        spellCheck={false}
        onChange={(e) => {
          update(e.target.value);
          requestAnimationFrame(syncSel);
        }}
        onKeyUp={syncSel}
        onClick={syncSel}
        onFocus={() => {
          setFocused(true);
          requestAnimationFrame(() => {
            ref.current?.setSelectionRange(value.length, value.length);
            syncSel();
          });
        }}
        onBlur={() => setFocused(false)}
        className="absolute inset-0 z-10 w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
      />
      {Array.from({ length }, (_, i) => {
        const ch = value[i];
        const active = focused && (i === Math.min(value.length, length - 1)) && (sel >= value.length || i === sel);
        return (
          <React.Fragment key={i}>
            {groupSize && i > 0 && i % groupSize === 0 && <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-border" />}
            <div
              aria-hidden="true"
              className={cn(
                "relative flex h-12 w-10 items-center justify-center rounded-md border border-input bg-background text-lg font-semibold tabular-nums shadow-xs transition-[border-color,box-shadow] duration-150",
                active && "border-ring ring-[3px] ring-ring/25",
                invalid && "border-destructive ring-destructive/20 animate-[kinema-shake_400ms_ease-in-out]"
              )}
            >
              {ch ? (
                <span key={ch + i} className="animate-[kinema-pop-in_220ms_cubic-bezier(0.34,1.56,0.64,1)]">{ch}</span>
              ) : active ? (
                <span className="h-5 w-px animate-[kinema-blink_1s_steps(2)_infinite] bg-foreground" />
              ) : null}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
