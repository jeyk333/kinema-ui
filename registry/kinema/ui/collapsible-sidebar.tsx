"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type NavItem = { id: string; label: string; icon: React.ReactNode; badge?: number; children?: { id: string; label: string }[] };

/**
 * An app sidebar that collapses to an icon rail. Labels fade and the width
 * springs; in the rail, hovering an item shows a tooltip and its sub-items
 * as a flyout. The active highlight glides between items. ⌘B toggles.
 */
function CollapsibleSidebar({ items, value: valueProp, defaultValue, onValueChange, header, footer, className }: { items: NavItem[]; value?: string; defaultValue?: string; onValueChange?: (id: string) => void; header?: React.ReactNode; footer?: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.id);
  const value = valueProp ?? inner;
  const [collapsed, setCollapsed] = React.useState(false);
  const [openGroup, setOpenGroup] = React.useState<string | null>(null);
  const [hover, setHover] = React.useState<string | null>(null);
  const set = (id: string) => { if (valueProp === undefined) setInner(id); onValueChange?.(id); };
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") { e.preventDefault(); setCollapsed((c) => !c); } };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); };
  }, []);
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.35, bounce: 0.1 };
  const activeTop = items.find((i) => i.id === value || i.children?.some((c) => c.id === value))?.id;

  return (
    <motion.nav data-slot="collapsible-sidebar" aria-label="Sidebar" animate={{ width: collapsed ? 64 : 240 }} transition={spring} className={cn("relative flex h-full shrink-0 flex-col gap-1 border-r bg-card p-2", className)}>
      <div className="flex h-10 items-center gap-2 px-1.5">
        <AnimatePresence initial={false}>{!collapsed && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0 flex-1 truncate">{header}</motion.div>}</AnimatePresence>
        <button type="button" aria-label={collapsed ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"} onClick={() => setCollapsed((c) => !c)} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">{collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}</button>
      </div>
      <ul className="grid gap-0.5">
        {items.map((it) => {
          const active = activeTop === it.id;
          const groupOpen = openGroup === it.id && !collapsed;
          return (
            <li key={it.id} className="relative" onPointerEnter={() => setHover(it.id)} onPointerLeave={() => setHover(null)}>
              <button type="button" aria-current={active ? "page" : undefined} aria-expanded={it.children ? groupOpen : undefined} aria-label={collapsed ? it.label : undefined} onClick={() => { if (it.children) { if (collapsed) set(it.children[0].id); else setOpenGroup(groupOpen ? null : it.id); } else set(it.id); }} onFocus={() => setHover(it.id)} onBlur={() => setHover(null)} className={cn("relative flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {active && <motion.span layoutId={`${uid}-active`} className="absolute inset-0 rounded-lg bg-accent" transition={spring} />}
                <span className="relative shrink-0 [&_svg]:size-4">{it.icon}</span>
                <AnimatePresence initial={false}>
                  {!collapsed && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.15 }} className="relative flex-1 truncate text-left">{it.label}</motion.span>}
                </AnimatePresence>
                {!collapsed && it.badge ? <span className="relative rounded-full bg-primary px-1.5 text-[10px] font-semibold tabular-nums text-primary-foreground">{it.badge}</span> : null}
                {collapsed && it.badge ? <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" /> : null}
                {!collapsed && it.children && <motion.span animate={{ rotate: groupOpen ? 90 : 0 }} transition={spring} className="relative"><ChevronRight className="size-3.5" /></motion.span>}
              </button>
              <AnimatePresence initial={false}>
                {groupOpen && it.children && (
                  <motion.ul initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="ml-5 overflow-hidden border-l pl-2">
                    {it.children.map((c) => <li key={c.id}><button type="button" aria-current={value === c.id ? "page" : undefined} onClick={() => set(c.id)} className={cn("block h-8 w-full rounded-md px-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", value === c.id ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>{c.label}</button></li>)}
                  </motion.ul>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {collapsed && hover === it.id && (
                  <motion.div initial={reduce ? false : { opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -4 }} transition={{ duration: 0.12 }} className="absolute left-full top-0 z-30 ml-2 min-w-36 rounded-lg border bg-popover p-1 text-sm shadow-lg">
                    <p className="px-2 py-1 font-medium">{it.label}</p>
                    {it.children?.map((c) => <button key={c.id} type="button" onClick={() => set(c.id)} className="block w-full rounded-md px-2 py-1 text-left text-muted-foreground hover:bg-accent hover:text-foreground">{c.label}</button>)}
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      {footer && <div className="mt-auto">{footer}</div>}
    </motion.nav>
  );
}

export { CollapsibleSidebar };
