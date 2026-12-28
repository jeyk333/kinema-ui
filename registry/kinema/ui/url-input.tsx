"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Globe, Link2 } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const parse = (s: string) => {
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return u.hostname.includes(".") ? u : null;
  } catch {
    return null;
  }
};

/**
 * A link field that understands what you paste: it adds https:// for you,
 * shows a site chip with the domain once the address is valid, and lets you
 * strip tracking parameters (utm_ and friends) with one click.
 */
function UrlInput({ value: valueProp, onValueChange, label = "Website", placeholder = "example.com", className }: { value?: string; onValueChange?: (v: string) => void; label?: string; placeholder?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [inner, setInner] = React.useState("");
  const value = valueProp ?? inner;
  const set = (v: string) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const u = value ? parse(value.trim()) : null;
  const tracking = u ? [...u.searchParams.keys()].filter((k) => /^(utm_|fbclid|gclid|ref$|mc_)/.test(k)) : [];
  const strip = () => { if (!u) return; tracking.forEach((k) => u.searchParams.delete(k)); set(u.toString().replace(/\?$/, "")); };
  const host = u?.hostname.replace(/^www\./, "");

  return (
    <div data-slot="url-input" className={cn("grid w-full max-w-md gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex h-11 items-center rounded-xl border bg-background focus-within:ring-2 focus-within:ring-ring">
        <span className="grid size-10 place-items-center text-muted-foreground">
          <AnimatePresence mode="popLayout" initial={false}>
            {u ? (
              <motion.span key="ok" initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} className="grid size-6 place-items-center rounded-md text-[11px] font-bold text-white" style={{ background: `oklch(0.5 0.14 ${[...(host ?? "")].reduce((a, c) => a + c.charCodeAt(0), 0) % 360})` }}>{host?.[0]?.toUpperCase()}</motion.span>
            ) : (
              <motion.span key="no" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }}><Link2 className="size-4" /></motion.span>
            )}
          </AnimatePresence>
        </span>
        <input id={id} type="url" inputMode="url" autoComplete="url" spellCheck={false} value={value} placeholder={placeholder} onChange={(e) => set(e.target.value)} onBlur={() => { if (u && !/^https?:\/\//i.test(value)) set(u.toString().replace(/\/$/, "")); }} aria-invalid={!!value && !u} className="h-full min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none" />
        <AnimatePresence>{u && <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="mr-3 grid size-5 place-items-center rounded-full bg-emerald-500 text-white" aria-label="Valid link"><Check className="size-3" strokeWidth={3} /></motion.span>}</AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {u && (
          <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-1"><Globe className="size-3" />{host}{u.pathname !== "/" && <span className="max-w-40 truncate opacity-70">{u.pathname}</span>}</span>
              {tracking.length > 0 && <button type="button" onClick={strip} className="rounded-full border px-2 py-1 font-medium text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">Remove {tracking.length} tracking {tracking.length === 1 ? "tag" : "tags"}</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {value && !u && <p className="text-xs text-destructive">That doesn&apos;t look like a web address yet.</p>}
    </div>
  );
}

export { UrlInput };
