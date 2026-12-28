"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Eye, EyeOff, RefreshCw } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A read-only field for API keys and tokens: masked by default, reveals with
 * a scramble, copies with a tick, and can roll a new value.
 */
function SecretField({ value, label = "API key", onRegenerate, className }: { value: string; label?: string; onRegenerate?: () => void; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [show, setShow] = React.useState(false);
  const [text, setText] = React.useState(() => value.slice(0, 6) + "•".repeat(Math.max(0, value.length - 10)) + value.slice(-4));
  const [copied, setCopied] = React.useState(false);
  const masked = value.slice(0, 6) + "•".repeat(Math.max(0, value.length - 10)) + value.slice(-4);
  React.useEffect(() => {
    if (!show) { setText(masked); return; }
    if (reduce) { setText(value); return; }
    let f = 0; const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    const t = setInterval(() => { f++; setText(value.split("").map((c, i) => (i < f * 2 ? c : chars[(i * 7 + f * 13) % chars.length])).join("")); if (f * 2 >= value.length) clearInterval(t); }, 25);
    return () => { clearInterval(t); };
  }, [show, value, masked, reduce]);
  const copy = async () => { try { await navigator.clipboard.writeText(value); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const btn = "grid size-8 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div data-slot="secret-field" className={cn("grid w-full max-w-md gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex h-11 items-center gap-1 rounded-xl border bg-muted/40 pl-3 pr-1.5">
        <input id={id} readOnly value={text} className="h-full min-w-0 flex-1 bg-transparent font-mono text-sm tracking-tight outline-none" onFocus={(e) => show && e.currentTarget.select()} />
        <button type="button" aria-label={show ? "Hide" : "Reveal"} aria-pressed={show} onClick={() => setShow((s) => !s)} className={btn}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
        <button type="button" aria-label={copied ? "Copied" : "Copy"} onClick={copy} className={btn}>
          <AnimatePresence mode="popLayout" initial={false}><motion.span key={String(copied)} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>{copied ? <Check className="size-4 text-emerald-700" /> : <Copy className="size-4" />}</motion.span></AnimatePresence>
        </button>
        {onRegenerate && <motion.button type="button" aria-label="Regenerate" onClick={() => { onRegenerate(); }} whileTap={reduce ? undefined : { rotate: 180 }} className={btn}><RefreshCw className="size-4" /></motion.button>}
      </div>
      <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </div>
  );
}

export { SecretField };
