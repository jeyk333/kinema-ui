"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { fuzzyScore } from "@/registry/kinema/ui/command";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

type Base = {
  options: ComboboxOption[];
  placeholder?: string;
  /** Lets people add a value that isn't in the list. */
  creatable?: boolean;
  onCreate?: (label: string) => ComboboxOption | void;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
};
type Single = Base & { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (v: string | null) => void };
type Multi = Base & { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (v: string[]) => void; maxChips?: number };

/**
 * Searchable select. Single or multiple, with chips that animate in and out,
 * Backspace to remove the last chip, fuzzy search, and an optional
 * "Create …" row. Follows the ARIA combobox pattern.
 */
export function Combobox(props: Single | Multi) {
  const { options, placeholder = "Select…", creatable, onCreate, emptyText = "No matches.", disabled, className } = props;
  const spring = useSprings();
  const multiple = props.multiple === true;
  const [innerSingle, setInnerSingle] = React.useState<string | null>(!multiple ? ((props as Single).defaultValue ?? null) : null);
  const [innerMulti, setInnerMulti] = React.useState<string[]>(multiple ? ((props as Multi).defaultValue ?? []) : []);
  const [extra, setExtra] = React.useState<ComboboxOption[]>([]);
  const all = React.useMemo(() => [...options, ...extra], [options, extra]);

  const selected: string[] = multiple
    ? ((props as Multi).value ?? innerMulti)
    : (((props as Single).value !== undefined ? (props as Single).value : innerSingle) ?? null) !== null
      ? [((props as Single).value !== undefined ? (props as Single).value : innerSingle) as string]
      : [];

  const commit = (next: string[]) => {
    if (multiple) {
      if ((props as Multi).value === undefined) setInnerMulti(next);
      (props as Multi).onValueChange?.(next);
    } else {
      const v = next[0] ?? null;
      if ((props as Single).value === undefined) setInnerSingle(v);
      (props as Single).onValueChange?.(v);
    }
  };

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();

  const matches = all
    .map((o) => ({ o, s: fuzzyScore(query, o.label) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => (query ? b.s - a.s : 0))
    .map((x) => x.o);
  const canCreate = creatable && query.trim() && !all.some((o) => o.label.toLowerCase() === query.trim().toLowerCase());
  const rows: (ComboboxOption & { create?: boolean })[] = [...matches, ...(canCreate ? [{ value: `__create`, label: query.trim(), create: true }] : [])];

  React.useEffect(() => setActive(0), [query, open]);

  const toggle = (row: (typeof rows)[number]) => {
    if (row.disabled) return;
    let opt: ComboboxOption = row;
    if (row.create) {
      opt = onCreate?.(row.label) ?? { value: row.label.toLowerCase().replace(/\s+/g, "-"), label: row.label };
      setExtra((e) => [...e, opt]);
    }
    if (multiple) {
      commit(selected.includes(opt.value) ? selected.filter((v) => v !== opt.value) : [...selected, opt.value]);
      setQuery("");
    } else {
      commit([opt.value]);
      setQuery("");
      setOpen(false);
    }
  };

  const labelOf = (v: string) => all.find((o) => o.value === v)?.label ?? v;
  const maxChips = multiple ? ((props as Multi).maxChips ?? Infinity) : 0;

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor {...{ asChild: true }}>
        <div
          data-slot="combobox"
          onClick={() => {
            if (disabled) return;
            inputRef.current?.focus();
            setOpen(true);
          }}
          className={cn(
            "flex min-h-10 w-full cursor-text flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-sm shadow-xs transition-[border-color,box-shadow] duration-150",
            "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25",
            disabled && "pointer-events-none opacity-50",
            className
          )}
        >
          {multiple && (
            <AnimatePresence initial={false}>
              {selected.slice(0, maxChips).map((v) => (
                <motion.span
                  key={v}
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.12 } }}
                  transition={spring.snappy}
                  className="inline-flex h-6 items-center gap-1 rounded-md bg-secondary pr-1 pl-2 text-xs font-medium"
                >
                  {labelOf(v)}
                  <button
                    type="button"
                    aria-label={`Remove ${labelOf(v)}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      commit(selected.filter((x) => x !== v));
                    }}
                    className="inline-flex size-4 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  </button>
                </motion.span>
              ))}
              {selected.length > maxChips && (
                <motion.span layout key="more" className="text-xs text-muted-foreground">+{selected.length - maxChips}</motion.span>
              )}
            </AnimatePresence>
          )}
          <input
            ref={inputRef}
            role="combobox"
            aria-label={props["aria-label"]}
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && rows[active] ? `${listId}-${active}` : undefined}
            disabled={disabled}
            value={query}
            placeholder={selected.length && multiple ? "" : !multiple && selected[0] ? labelOf(selected[0]) : placeholder}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                setActive((a) => (rows.length ? (a + 1) % rows.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => (rows.length ? (a - 1 + rows.length) % rows.length : 0));
              } else if (e.key === "Enter" && open && rows[active]) {
                e.preventDefault();
                toggle(rows[active]);
              } else if (e.key === "Backspace" && !query && multiple && selected.length) {
                commit(selected.slice(0, -1));
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            className={cn(
              "min-w-16 flex-1 bg-transparent px-1 outline-none",
              !multiple && selected[0] && !query ? "placeholder:text-foreground" : "placeholder:text-muted-foreground"
            )}
          />
          <svg viewBox="0 0 16 16" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-kinema", open && "rotate-180")} aria-hidden="true">
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if ((e.target as Node | null) && inputRef.current?.parentElement?.contains(e.target as Node)) e.preventDefault();
          }}
          className="kinema-pop z-50 w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.2)]"
        >
          <div id={listId} role="listbox" aria-multiselectable={multiple || undefined} className="max-h-64 overflow-y-auto">
            {rows.length === 0 && <p className="px-2 py-6 text-center text-sm text-muted-foreground">{emptyText}</p>}
            <LayoutGroup id={listId}>
              {rows.map((row, i) => {
                const isSel = !row.create && selected.includes(row.value);
                return (
                  <div
                    key={row.value + i}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={isSel}
                    aria-disabled={row.disabled || undefined}
                    onMouseMove={() => setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggle(row)}
                    className={cn("relative isolate flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm", row.disabled && "opacity-50")}
                  >
                    {i === active && <motion.span layoutId="kinema-combo-hl" transition={spring.glide} className="absolute inset-0 -z-10 rounded-md bg-accent" />}
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      {row.create ? (
                        <svg viewBox="0 0 16 16" className="size-4 text-muted-foreground" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                      ) : (
                        isSel && (
                          <svg viewBox="0 0 16 16" fill="none" className="size-4" aria-hidden="true">
                            <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="[stroke-dasharray:1] animate-[kinema-draw_220ms_ease-out]" />
                          </svg>
                        )
                      )}
                    </span>
                    <span className="grid min-w-0">
                      <span className="truncate">{row.create ? <>Create “{row.label}”</> : row.label}</span>
                      {row.description && <span className="truncate text-xs text-muted-foreground">{row.description}</span>}
                    </span>
                  </div>
                );
              })}
            </LayoutGroup>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
