"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

/**
 * Read JSON like a human. Objects and arrays fold open on springs, values are
 * coloured by type, search highlights matching keys and values and opens
 * their parents, and clicking a value copies its path.
 */
function JsonViewer({ data, defaultExpandDepth = 1, className }: { data: Json; defaultExpandDepth?: number; className?: string }) {
  const [q, setQ] = React.useState("");
  const [copied, setCopied] = React.useState<string | null>(null);
  const matches = React.useMemo(() => {
    const out = new Set<string>();
    if (!q) return out;
    const walk = (v: Json, path: string) => {
      if (v && typeof v === "object") for (const [k, c] of Object.entries(v)) {
        const p = Array.isArray(v) ? `${path}[${k}]` : `${path}.${k}`;
        if (k.toLowerCase().includes(q.toLowerCase())) out.add(p);
        walk(c, p);
      }
      else if (String(v).toLowerCase().includes(q.toLowerCase())) out.add(path);
    };
    walk(data, "$");
    return out;
  }, [q, data]);
  const copy = (p: string) => {
    navigator.clipboard?.writeText(p);
    setCopied(p);
    setTimeout(() => setCopied(null), 1200);
  };
  return (
    <div data-slot="json-viewer" className={cn("w-full overflow-hidden rounded-xl border bg-card", className)}>
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search keys and values" aria-label="Search JSON" className="h-7 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        {q && <span className="text-xs text-muted-foreground tabular-nums">{matches.size} found</span>}
      </div>
      <div role="tree" aria-label="JSON" className="max-h-96 overflow-auto p-3 font-mono text-[13px] leading-6">
        <Node k={null} v={data} path="$" depth={0} open={defaultExpandDepth} q={q} matches={matches} onCopy={copy} />
      </div>
      <div className="h-7 border-t px-3 text-[11px] leading-7 text-muted-foreground" aria-live="polite">{copied ? `Copied path ${copied}` : "Click a value to copy its path."}</div>
    </div>
  );
}

function Node({ k, v, path, depth, open: openDepth, q, matches, onCopy }: { k: string | null; v: Json; path: string; depth: number; open: number; q: string; matches: Set<string>; onCopy: (p: string) => void }) {
  const reduce = useReducedMotion();
  const isObj = v !== null && typeof v === "object";
  const hasMatchInside = q && [...matches].some((m) => m.startsWith(path) && m !== path);
  const [open, setOpen] = React.useState(depth < openDepth);
  const shown = open || !!hasMatchInside;
  const hit = matches.has(path);
  const key = k !== null && <span className={cn("text-[oklch(0.55_0.15_300)] dark:text-[oklch(0.78_0.12_300)]", hit && "rounded bg-warning/30")}>{/^\d+$/.test(k) ? k : `"${k}"`}<span className="text-muted-foreground">: </span></span>;
  if (!isObj) {
    const color = typeof v === "string" ? "text-[oklch(0.55_0.13_150)] dark:text-[oklch(0.78_0.13_150)]" : typeof v === "number" ? "text-[oklch(0.5_0.14_50)] dark:text-[oklch(0.8_0.13_60)]" : "text-[oklch(0.55_0.15_250)] dark:text-[oklch(0.75_0.12_250)]";
    return (
      <div role="treeitem" aria-selected={false} style={{ paddingLeft: depth * 16 + 18 }}>
        {key}
        <button type="button" onClick={() => onCopy(path)} className={cn("rounded px-0.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50", color, hit && "bg-warning/30")}>{typeof v === "string" ? `"${v}"` : String(v)}</button>
      </div>
    );
  }
  const entries = Object.entries(v as object) as [string, Json][];
  const arr = Array.isArray(v);
  return (
    <div role="treeitem" aria-expanded={shown} aria-selected={false}>
      <button type="button" onClick={() => setOpen(!shown)} className="flex w-full items-center rounded text-left outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring/50" style={{ paddingLeft: depth * 16 }}>
        <motion.svg viewBox="0 0 12 12" className="mr-1.5 size-3 shrink-0 text-muted-foreground" animate={{ rotate: shown ? 90 : 0 }} transition={{ duration: reduce ? 0 : 0.15 }} aria-hidden="true"><path d="M4 2.5L8 6l-4 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></motion.svg>
        {key}
        <span className="text-muted-foreground">{arr ? "[" : "{"}</span>
        {!shown && <span className="mx-1 rounded bg-muted px-1.5 text-[11px] text-muted-foreground">{entries.length} {arr ? "items" : "keys"}</span>}
        {!shown && <span className="text-muted-foreground">{arr ? "]" : "}"}</span>}
      </button>
      <AnimatePresence initial={false}>
        {shown && (
          <motion.div role="group" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: "spring", visualDuration: 0.25, bounce: 0 }} className="overflow-hidden">
            {entries.map(([ck, cv]) => (
              <Node key={ck} k={ck} v={cv} path={arr ? `${path}[${ck}]` : `${path}.${ck}`} depth={depth + 1} open={openDepth} q={q} matches={matches} onCopy={onCopy} />
            ))}
            <div className="text-muted-foreground" style={{ paddingLeft: depth * 16 + 18 }}>{arr ? "]" : "}"}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { JsonViewer };
export type { Json };
