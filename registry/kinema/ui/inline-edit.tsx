"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Pencil } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Text that turns into a field when you click it. Enter or blur saves with a
 * tick that pops and fades, Escape restores the old value, and an async save
 * shows a spinner and shakes back on failure.
 */
function InlineEdit({
  value: valueProp,
  defaultValue = "",
  onSave,
  placeholder = "Click to add",
  label,
  multiline = false,
  className,
}: {
  value?: string;
  defaultValue?: string;
  /** Return false, or throw, to reject the edit. May be async. */
  onSave?: (v: string) => boolean | void | Promise<boolean | void>;
  placeholder?: string;
  /** Accessible name, e.g. "Project name". */
  label: string;
  multiline?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value);
  const [state, setState] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const [shake, setShake] = React.useState(0);
  const field = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (editing) { field.current?.focus(); field.current?.select(); }
  }, [editing]);
  React.useEffect(() => {
    if (state !== "saved") return;
    const t = setTimeout(() => setState("idle"), 1400);
    return () => { clearTimeout(t); };
  }, [state]);

  const commit = async () => {
    const next = draft.trim();
    if (next === value) { setEditing(false); return; }
    setState("saving");
    let ok: boolean | void = true;
    try { ok = await onSave?.(next); } catch { ok = false; }
    if (ok === false) { setState("error"); setShake((s) => s + 1); field.current?.focus(); return; }
    if (valueProp === undefined) setInner(next);
    setEditing(false);
    setState("saved");
    requestAnimationFrame(() => trigger.current?.focus());
  };
  const cancel = () => { setDraft(value); setEditing(false); setState("idle"); requestAnimationFrame(() => trigger.current?.focus()); };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.3, bounce: 0.35 };
  const Field = multiline ? "textarea" : "input";

  return (
    <div data-slot="inline-edit" className={cn("group relative inline-flex min-w-40 max-w-full items-center", className)}>
      {editing ? (
        <motion.div key={shake} animate={shake && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : undefined} transition={{ duration: 0.3 }} className="w-full">
          <Field
            ref={field}
            aria-label={label}
            aria-invalid={state === "error"}
            value={draft}
            rows={multiline ? 3 : undefined}
            disabled={state === "saving"}
            onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => { setDraft(e.target.value); if (state === "error") setState("idle"); }}
            onBlur={() => state !== "saving" && commit()}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === "Escape") { e.preventDefault(); cancel(); }
              if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) { e.preventDefault(); commit(); }
            }}
            className={cn("w-full resize-none rounded-md border bg-background px-2 py-1 outline-none ring-ring focus:ring-2", state === "error" && "border-destructive ring-destructive/40")}
          />
          {state === "error" && <p role="alert" className="mt-1 text-xs text-destructive">Couldn&apos;t save. Try again or press Esc.</p>}
        </motion.div>
      ) : (
        <button ref={trigger} type="button" onClick={() => { setDraft(value); setEditing(true); }} aria-label={`${label}: ${value || "empty"}. Edit`} className="-mx-2 flex max-w-full items-center gap-2 rounded-md px-2 py-1 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
          <span className={cn("min-w-0 break-words", !value && "text-muted-foreground")}>{value || placeholder}</span>
          <Pencil className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true" />
        </button>
      )}
      <AnimatePresence>
        {(state === "saved" || state === "saving") && (
          <motion.span initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={spring} className="ml-2 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500 text-white" role="status" aria-label={state === "saving" ? "Saving" : "Saved"}>
            {state === "saving" ? <span className="size-3 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check className="size-3" strokeWidth={3} />}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

export { InlineEdit };
