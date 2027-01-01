"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles, Undo2 } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const demoEnhance = async (text: string) => {
  await new Promise((r) => setTimeout(r, 1100));
  const base = text.trim().replace(/[.\s]+$/, "");
  return `${base}. Keep it under 150 words, use a friendly tone, and end with one clear next step for the reader.`;
};

/**
 * A prompt box that can improve what you wrote. Press Enhance and a light
 * sweeps the text while the model rewrites it, then the new wording types
 * itself in. Undo puts your original back.
 */
function PromptEnhancer({
  defaultValue = "",
  onValueChange,
  onEnhance = demoEnhance,
  placeholder = "Describe what you want…",
  className,
}: {
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Return the improved prompt. A demo rewrite runs when missing. */
  onEnhance?: (value: string) => Promise<string>;
  placeholder?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [value, setValue] = React.useState(defaultValue);
  const [before, setBefore] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null);
  React.useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const set = (v: string) => {
    setValue(v);
    onValueChange?.(v);
  };

  const enhance = async () => {
    if (!value.trim() || busy) return;
    setBusy(true);
    const original = value;
    try {
      const next = await onEnhance(original);
      setBefore(original);
      if (reduce) {
        set(next);
      } else {
        // Type the new wording in a few words at a time.
        const words = next.split(" ");
        let i = 0;
        await new Promise<void>((done) => {
          timer.current = setInterval(() => {
            i = Math.min(words.length, i + 2);
            setValue(words.slice(0, i).join(" "));
            if (i >= words.length) {
              if (timer.current) clearInterval(timer.current);
              done();
            }
          }, 40);
        });
        onValueChange?.(next);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-slot="prompt-enhancer" className={cn("relative w-full max-w-md overflow-hidden rounded-xl border bg-card transition-shadow focus-within:ring-[3px] focus-within:ring-ring/40", className)}>
      <textarea
        value={value}
        onChange={(e) => {
          set(e.target.value);
          setBefore(null);
        }}
        readOnly={busy}
        rows={4}
        aria-label="Prompt"
        placeholder={placeholder}
        className="block w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-sm leading-6 outline-none placeholder:text-muted-foreground"
      />
      {/* The sweep of light while the model works. */}
      <AnimatePresence>
        {busy && !reduce && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity }}
            className="pointer-events-none absolute inset-y-0 left-0 w-full"
            style={{ background: "linear-gradient(100deg, transparent 30%, color-mix(in oklch, var(--primary) 16%, transparent) 50%, transparent 70%)" }}
          />
        )}
      </AnimatePresence>
      <div className="flex items-center gap-2 px-2.5 pb-2.5">
        <button
          type="button"
          onClick={enhance}
          disabled={busy || !value.trim()}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground outline-none transition-opacity focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-40"
        >
          <motion.span animate={busy && !reduce ? { rotate: [0, 20, -20, 0], scale: [1, 1.25, 1] } : { rotate: 0, scale: 1 }} transition={{ duration: 0.9, repeat: busy ? Infinity : 0 }} className="grid place-items-center">
            <Sparkles aria-hidden="true" className="size-3.5" />
          </motion.span>
          {busy ? "Enhancing" : "Enhance"}
        </button>
        <AnimatePresence initial={false}>
          {before !== null && !busy && (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              onClick={() => {
                set(before);
                setBefore(null);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              <Undo2 aria-hidden="true" className="size-3.5" />
              Undo
            </motion.button>
          )}
        </AnimatePresence>
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">{value.trim() ? value.trim().split(/\s+/).length : 0} words</span>
      </div>
      <span role="status" className="sr-only">
        {busy ? "Improving your prompt" : before !== null ? "Prompt improved" : ""}
      </span>
    </div>
  );
}

export { PromptEnhancer };
