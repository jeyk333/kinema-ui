"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

export interface CommandItem {
  id: string;
  label: string;
  /** Extra words that should match, e.g. synonyms. */
  keywords?: string[];
  icon?: React.ReactNode;
  shortcut?: string;
  hint?: string;
  onSelect: () => void;
}
export interface CommandGroup {
  heading: string;
  items: CommandItem[];
}

/** Subsequence match with a score: consecutive and word-start hits rank higher. */
export function fuzzyScore(query: string, text: string) {
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();
  if (!q) return 1;
  if (t.includes(q)) return 100 - t.indexOf(q);
  let ti = 0;
  let score = 0;
  let streak = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return 0;
    streak = found === ti ? streak + 1 : 0;
    score += 1 + streak * 2 + (found === 0 || t[found - 1] === " " ? 3 : 0);
    ti = found + 1;
  }
  return score;
}

/**
 * Search box plus a list you drive from the keyboard. Fuzzy matching ranks the
 * best hits first, the highlight glides between rows, and groups collapse when
 * nothing in them matches. Use it inline, or in <CommandDialog> for ⌘K.
 */
export function Command({
  groups,
  placeholder = "Type a command or search…",
  emptyText = "No results.",
  onDone,
  className,
}: {
  groups: CommandGroup[];
  placeholder?: string;
  emptyText?: string;
  /** Called after an item runs, e.g. to close a dialog. */
  onDone?: () => void;
  className?: string;
}) {
  const spring = useSprings();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const listRef = React.useRef<HTMLDivElement>(null);

  const filtered = React.useMemo(() => {
    return groups
      .map((g) => ({
        ...g,
        items: g.items
          .map((it) => ({ it, s: Math.max(fuzzyScore(query, it.label), ...(it.keywords ?? []).map((k) => fuzzyScore(query, k) * 0.8)) }))
          .filter((x) => x.s > 0)
          .sort((a, b) => b.s - a.s)
          .map((x) => x.it),
      }))
      .filter((g) => g.items.length);
  }, [groups, query]);
  const flat = filtered.flatMap((g) => g.items);

  React.useEffect(() => setActive(0), [query]);
  React.useEffect(() => {
    // Keep the active row visible by scrolling the list only. scrollIntoView would also scroll the page.
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!list || !row) return;
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    if (active === 0) list.scrollTop = 0;
    else if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 6);
    else if (top + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + row.offsetHeight - list.clientHeight + 6;
  }, [active]);

  const run = (it: CommandItem | undefined) => {
    if (!it) return;
    it.onSelect();
    onDone?.();
  };

  let index = -1;
  return (
    <div data-slot="command" className={cn("flex flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground", className)}>
      <div className="flex items-center gap-2 border-b px-3">
        <svg viewBox="0 0 16 16" fill="none" className="size-4 shrink-0 text-muted-foreground" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={flat[active] ? `${listId}-${flat[active].id}` : undefined}
          aria-autocomplete="list"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => (flat.length ? (a + 1) % flat.length : 0));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => (flat.length ? (a - 1 + flat.length) % flat.length : 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              run(flat[active]);
            } else if (e.key === "Home" && e.ctrlKey) {
              setActive(0);
            }
          }}
          placeholder={placeholder}
          className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div ref={listRef} id={listId} role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-1.5">
        {flat.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{emptyText}</p>}
        <LayoutGroup id={listId}>
          {filtered.map((g) => (
            <div key={g.heading} role="group" aria-label={g.heading} className="pb-1">
              <div className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{g.heading}</div>
              {g.items.map((it) => {
                index += 1;
                const i = index;
                const on = i === active;
                return (
                  <div
                    key={it.id}
                    id={`${listId}-${it.id}`}
                    data-index={i}
                    role="option"
                    aria-selected={on}
                    onMouseMove={() => setActive(i)}
                    onClick={() => run(it)}
                    className="relative isolate flex h-10 cursor-default items-center gap-3 rounded-md px-2 text-sm [&_svg]:size-4 [&_svg]:text-muted-foreground"
                  >
                    {on && <motion.span layoutId="kinema-cmd-hl" transition={spring.glide} className="absolute inset-0 -z-10 rounded-md bg-accent" />}
                    {it.icon}
                    <span className="flex-1 truncate">{it.label}</span>
                    {it.hint && <span className="text-xs text-muted-foreground">{it.hint}</span>}
                    {it.shortcut && <kbd className="rounded border bg-muted px-1.5 font-sans text-[11px] text-muted-foreground">{it.shortcut}</kbd>}
                  </div>
                );
              })}
            </div>
          ))}
        </LayoutGroup>
      </div>
      <div className="flex items-center gap-3 border-t px-3 py-2 text-[11px] text-muted-foreground">
        <span><kbd className="font-sans">↑↓</kbd> to move</span>
        <span><kbd className="font-sans">↵</kbd> to select</span>
        <span className="ml-auto"><kbd className="font-sans">esc</kbd> to close</span>
      </div>
    </div>
  );
}

/** Listen for ⌘K / Ctrl+K (or another key) anywhere on the page. */
export function useHotkey(key: string, handler: () => void, { meta = true } = {}) {
  const ref = React.useRef(handler);
  ref.current = handler;
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key.toLowerCase() && (!meta || e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        ref.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [key, meta]);
}

/** Command palette in a dialog. Opens on ⌘K / Ctrl+K unless `hotkey={false}`. */
export function CommandDialog({
  open,
  onOpenChange,
  hotkey = true,
  ...props
}: React.ComponentProps<typeof Command> & { open: boolean; onOpenChange: (o: boolean) => void; hotkey?: boolean }) {
  const spring = useSprings();
  useHotkey("k", () => hotkey && onOpenChange(!open));
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay forceMount {...{ asChild: true }}>
              <motion.div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </DialogPrimitive.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex justify-center px-4 pt-[14vh]">
              <DialogPrimitive.Content forceMount {...{ asChild: true }} aria-describedby={undefined}>
                <motion.div
                  className="pointer-events-auto h-fit w-full max-w-xl outline-none"
                  initial={{ opacity: 0, scale: 0.96, y: -8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
                  transition={spring.gentle}
                >
                  <DialogPrimitive.Title className="sr-only">Command menu</DialogPrimitive.Title>
                  <Command {...props} onDone={() => onOpenChange(false)} className="shadow-[0_24px_64px_-12px_rgb(0_0_0/0.35)]" />
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
