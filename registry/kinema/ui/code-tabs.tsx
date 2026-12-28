"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type CodeTab = { id: string; label: string; code: string; highlight?: number[] };

/**
 * Code samples in tabs (npm / pnpm / bun, or React / Vue): the tab pill
 * glides, the panel cross-fades, chosen lines are highlighted, and copy
 * gives a tick. Remembers the last tab per `storageKey` in this browser.
 */
function CodeTabs({ tabs, storageKey, title, className }: { tabs: CodeTab[]; storageKey?: string; title?: string; className?: string }) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const [cur, setCur] = React.useState(tabs[0].id);
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!storageKey) return;
    try { const s = localStorage.getItem(`kinema-tabs:${storageKey}`); if (s && tabs.some((t) => t.id === s)) setCur(s); } catch { /* storage blocked */ }
  }, [storageKey, tabs]);
  const pick = (t: string) => { setCur(t); if (storageKey) try { localStorage.setItem(`kinema-tabs:${storageKey}`, t); } catch { /* ignore */ } };
  const tab = tabs.find((t) => t.id === cur) ?? tabs[0];
  const copy = async () => { try { await navigator.clipboard.writeText(tab.code); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1400); };

  return (
    <div data-slot="code-tabs" className={cn("overflow-hidden rounded-2xl border bg-neutral-950 text-neutral-100", className)}>
      <div className="flex items-center gap-1 border-b border-white/10 px-2 py-1.5">
        {title && <span className="mr-2 pl-2 text-xs text-neutral-400">{title}</span>}
        <div role="tablist" aria-label="Code samples" className="flex gap-1">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={t.id === cur} onClick={() => pick(t.id)} className="relative rounded-md px-3 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-white/60">
              {t.id === cur && <motion.span layoutId={`${id}-tab`} className="absolute inset-0 rounded-md bg-white/10" transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.25, bounce: 0.2 }} />}
              <span className={cn("relative", t.id === cur ? "text-white" : "text-neutral-400")}>{t.label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy code"} className="ml-auto grid size-8 place-items-center rounded-md text-neutral-400 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={String(copied)} initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>{copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}</motion.span>
          </AnimatePresence>
        </button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.pre key={tab.id} role="tabpanel" tabIndex={0} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className="overflow-x-auto py-3 font-mono text-[13px] leading-6">
          {tab.code.split("\n").map((l, i) => (
            <div key={i} className={cn("flex px-4", tab.highlight?.includes(i + 1) && "border-l-2 border-sky-400 bg-sky-400/10 pl-[14px]")}>
              <span className="mr-4 w-5 shrink-0 select-none text-right text-neutral-600">{i + 1}</span>
              <span className="whitespace-pre">{l || " "}</span>
            </div>
          ))}
        </motion.pre>
      </AnimatePresence>
    </div>
  );
}

export { CodeTabs };
