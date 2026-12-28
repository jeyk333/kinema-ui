"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type SlashItem = { id: string; label: string; hint?: string; icon?: React.ReactNode; insert: string };

/**
 * A text box with a slash menu. Type `/` and a menu opens at the caret,
 * filtering as you type; arrow keys move, Enter inserts the snippet and the
 * menu folds away.
 */
function SlashCommand({ items, value: valueProp, defaultValue = "", onValueChange, placeholder = "Write something, or type / for commands", rows = 5, className }: { items: SlashItem[]; value?: string; defaultValue?: string; onValueChange?: (v: string) => void; placeholder?: string; rows?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const set = (v: string) => { if (valueProp === undefined) setInner(v); onValueChange?.(v); };
  const ta = React.useRef<HTMLTextAreaElement>(null);
  const mirror = React.useRef<HTMLDivElement>(null);
  const [menu, setMenu] = React.useState<{ start: number; q: string; x: number; y: number } | null>(null);
  const [hi, setHi] = React.useState(0);
  const id = React.useId();
  const list = menu ? items.filter((i) => i.label.toLowerCase().includes(menu.q.toLowerCase())) : [];

  const caretXY = (pos: number) => {
    const el = ta.current!, m = mirror.current!;
    m.textContent = el.value.slice(0, pos);
    const span = document.createElement("span");
    span.textContent = "\u200b";
    m.appendChild(span);
    return { x: span.offsetLeft, y: span.offsetTop - el.scrollTop + 22 };
  };
  const scan = () => {
    const el = ta.current!;
    const pos = el.selectionStart;
    const before = el.value.slice(0, pos);
    const m = /(^|\s)\/(\w*)$/.exec(before);
    if (m) {
      const start = pos - m[2].length - 1;
      const xy = caretXY(start);
      setMenu({ start, q: m[2], ...xy });
    } else setMenu(null);
  };
  const choose = (it: SlashItem) => {
    if (!menu) return;
    const el = ta.current!;
    const end = el.selectionStart;
    const next = value.slice(0, menu.start) + it.insert + value.slice(end);
    set(next);
    setMenu(null);
    const caret = menu.start + it.insert.length;
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(caret, caret); });
  };

  return (
    <div data-slot="slash-command" className={cn("relative w-full", className)}>
      <div ref={mirror} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 overflow-hidden whitespace-pre-wrap break-words p-3 text-sm leading-6" />
      <textarea
        ref={ta}
        rows={rows}
        value={value}
        placeholder={placeholder}
        aria-label="Message"
        role="combobox"
        aria-expanded={!!menu && list.length > 0}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={menu && list[hi] ? `${id}-${list[hi].id}` : undefined}
        onChange={(e) => { set(e.target.value); setHi(0); requestAnimationFrame(scan); }}
        onClick={scan}
        onBlur={() => setTimeout(() => setMenu(null), 120)}
        onKeyDown={(e) => {
          if (!menu || !list.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => (h + 1) % list.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => (h - 1 + list.length) % list.length); }
          else if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); choose(list[hi]); }
          else if (e.key === "Escape") { e.preventDefault(); setMenu(null); }
        }}
        className="w-full resize-none rounded-xl border bg-background p-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring"
      />
      <AnimatePresence>
        {menu && list.length > 0 && (
          <motion.ul
            id={id}
            role="listbox"
            aria-label="Commands"
            initial={reduce ? false : { opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.22, bounce: 0.2 }}
            className="absolute z-50 w-60 origin-top-left rounded-xl border bg-popover p-1 shadow-lg"
            style={{ left: Math.min(menu.x, 9999), top: menu.y + 10 }}
          >
            {list.map((it, n) => (
              <li key={it.id} id={`${id}-${it.id}`} role="option" aria-selected={n === hi} onPointerDown={(e) => { e.preventDefault(); choose(it); }} onPointerEnter={() => setHi(n)} className="relative flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm">
                {n === hi && <motion.span layoutId={`${id}-hl`} className="absolute inset-0 rounded-lg bg-accent" transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.2, bounce: 0.2 }} />}
                {it.icon && <span className="relative grid size-7 place-items-center rounded-md border bg-background text-muted-foreground [&_svg]:size-3.5">{it.icon}</span>}
                <span className="relative grid">
                  <span>{it.label}</span>
                  {it.hint && <span className="text-xs text-muted-foreground">{it.hint}</span>}
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export { SlashCommand };
