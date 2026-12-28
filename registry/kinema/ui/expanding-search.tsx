"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Search, X } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A search icon that grows into a field when clicked or when you press "/".
 * Recent searches drop down underneath, can be removed one by one, and the
 * field shrinks back when you leave it empty.
 */
function ExpandingSearch({ onSearch, recent: recentProp = [], placeholder = "Search", width = 280, className }: { onSearch?: (q: string) => void; recent?: string[]; placeholder?: string; width?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [recent, setRecent] = React.useState(recentProp);
  const [hi, setHi] = React.useState(-1);
  const [focused, setFocused] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !open && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); };
  }, [open]);
  React.useEffect(() => { if (open) input.current?.focus(); }, [open]);
  const list = recent.filter((r) => r.toLowerCase().includes(q.toLowerCase())).slice(0, 5);
  const submit = (v: string) => {
    if (!v.trim()) return;
    setRecent((r) => [v, ...r.filter((x) => x !== v)].slice(0, 8));
    onSearch?.(v);
    setQ(v);
    setHi(-1);
    input.current?.blur();
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.2 };

  return (
    <div ref={root} data-slot="expanding-search" className={cn("relative", className)} onBlur={(e) => { if (!root.current?.contains(e.relatedTarget as Node)) { if (!q) setOpen(false); setHi(-1); } }}>
      <motion.div animate={{ width: open ? width : 40 }} transition={spring} className="flex h-10 items-center overflow-hidden rounded-full border bg-background focus-within:ring-2 focus-within:ring-ring">
        <button type="button" aria-label={open ? "Search" : "Open search (press /)"} onClick={() => (open ? submit(q) : setOpen(true))} className="grid size-10 shrink-0 place-items-center text-muted-foreground outline-none hover:text-foreground"><Search className="size-4" /></button>
        <input
          ref={input}
          tabIndex={open ? 0 : -1}
          value={q}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => { setQ(e.target.value); setHi(-1); }}
          placeholder={placeholder}
          aria-label={placeholder}
          role="combobox"
          aria-expanded={open && list.length > 0}
          aria-controls={id}
          aria-activedescendant={hi >= 0 ? `${id}-${hi}` : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(list.length - 1, h + 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(-1, h - 1)); }
            else if (e.key === "Enter") { e.preventDefault(); submit(hi >= 0 ? list[hi] : q); }
            else if (e.key === "Escape") { setQ(""); setOpen(false); }
          }}
          className="h-full min-w-0 flex-1 bg-transparent pr-2 text-sm outline-none"
        />
        <AnimatePresence>
          {q && (
            <motion.button initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} type="button" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }} className="mr-2 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"><X className="size-3" /></motion.button>
          )}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {open && focused && list.length > 0 && (
          <motion.ul id={id} role="listbox" aria-label="Recent searches" initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={spring} className="absolute left-0 top-full z-30 mt-2 grid gap-0.5 rounded-xl border bg-popover p-1 shadow-lg" style={{ width }}>
            <li className="px-2 py-1 text-xs text-muted-foreground" role="presentation">Recent</li>
            <AnimatePresence initial={false}>
              {list.map((r, i) => (
                <motion.li key={r} id={`${id}-${i}`} role="option" aria-selected={hi === i} layout exit={{ opacity: 0, height: 0 }} onPointerDown={(e) => { e.preventDefault(); submit(r); }} onPointerEnter={() => setHi(i)} className={cn("group flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm", hi === i && "bg-accent")}>
                  <Clock className="size-3.5 text-muted-foreground" />
                  <span className="flex-1 truncate">{r}</span>
                  <button type="button" tabIndex={-1} aria-label={`Remove ${r}`} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); setRecent((x) => x.filter((y) => y !== r)); }} className="grid size-5 place-items-center rounded text-muted-foreground opacity-0 hover:bg-background group-hover:opacity-100"><X className="size-3" /></button>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export { ExpandingSearch };
