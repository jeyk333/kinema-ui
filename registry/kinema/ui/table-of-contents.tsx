"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type TocItem = { id: string; label: string; level?: 2 | 3 };

/**
 * An "On this page" list that follows your reading: the active marker glides
 * along a rail to the section in view, a thin progress line fills, and
 * clicking jumps smoothly. Pass a scroll container ref for boxed layouts.
 */
function TableOfContents({ items, container, offset = 80, className }: { items: TocItem[]; container?: React.RefObject<HTMLElement | null>; offset?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [active, setActive] = React.useState(items[0]?.id);
  const [prog, setProg] = React.useState(0);
  const list = React.useRef<HTMLOListElement>(null);
  const [marker, setMarker] = React.useState({ top: 0, height: 0 });
  React.useEffect(() => {
    const root = container?.current ?? null;
    const scroller: HTMLElement | Window = root ?? window;
    const onScroll = () => {
      const top = root ? root.getBoundingClientRect().top : 0;
      let cur = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top - top <= offset + 4) cur = it.id;
      }
      setActive(cur);
      const sh = root ? root.scrollHeight - root.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
      const st = root ? root.scrollTop : window.scrollY;
      setProg(sh > 0 ? st / sh : 0);
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => { scroller.removeEventListener("scroll", onScroll); };
  }, [items, container, offset]);
  React.useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-toc="${active}"]`);
    if (el) setMarker({ top: el.offsetTop, height: el.offsetHeight });
  }, [active]);
  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const root = container?.current;
    if (root) root.scrollTo({ top: el.offsetTop - offset + 8, behavior: reduce ? "auto" : "smooth" });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset + 8, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <nav data-slot="table-of-contents" aria-label="On this page" className={cn("text-sm", className)}>
      <p className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">On this page <span className="tabular-nums">{Math.round(prog * 100)}%</span></p>
      <ol ref={list} className="relative grid gap-0.5 border-l">
        <motion.span aria-hidden="true" className="absolute -left-px w-0.5 rounded-full bg-primary" animate={marker} transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.15 }} />
        {items.map((it) => (
          <li key={it.id} data-toc={it.id}>
            <a href={`#${it.id}`} aria-current={active === it.id ? "location" : undefined} onClick={(e) => { e.preventDefault(); jump(it.id); }} className={cn("block py-1 pr-2 outline-none transition-colors focus-visible:underline", it.level === 3 ? "pl-6 text-[13px]" : "pl-3", active === it.id ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>{it.label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export { TableOfContents };
