"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { TriangleAlert } from "lucide-react";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * A lightweight "Are you sure?" that pops from the button instead of a full
 * dialog. The trigger stays in place, the popover springs out with an arrow,
 * Cancel gets focus by default, and Escape or clicking away dismisses it.
 */
function ConfirmPopover({ children, title, description, confirmLabel = "Delete", onConfirm, danger = true, side = "top", className }: { children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void; "aria-expanded"?: boolean; "aria-haspopup"?: string }>; title: string; description?: string; confirmLabel?: string; onConfirm: () => void; danger?: boolean; side?: "top" | "bottom"; className?: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLSpanElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); (root.current?.firstElementChild as HTMLElement)?.focus(); } };
    window.addEventListener("pointerdown", off);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("pointerdown", off); window.removeEventListener("keydown", k); };
  }, [open]);
  const trigger = React.cloneElement(children, { onClick: (e: React.MouseEvent) => { children.props.onClick?.(e); setOpen((o) => !o); }, "aria-expanded": open, "aria-haspopup": "dialog" });

  return (
    <span ref={root} data-slot="confirm-popover" className={cn("relative inline-flex", className)}>
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            role="alertdialog"
            aria-labelledby={`${id}-t`}
            aria-describedby={description ? `${id}-d` : undefined}
            initial={reduce ? false : { opacity: 0, scale: 0.9, y: side === "top" ? 6 : -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: side === "top" ? 4 : -4 }}
            transition={{ type: "spring", visualDuration: 0.25, bounce: 0.3 }}
            className={cn("absolute left-1/2 z-40 w-64 -translate-x-1/2 rounded-xl border bg-popover p-3 shadow-xl", side === "top" ? "bottom-full mb-2.5 origin-bottom" : "top-full mt-2.5 origin-top")}
          >
            <span aria-hidden="true" className={cn("absolute left-1/2 size-2.5 -translate-x-1/2 rotate-45 border bg-popover", side === "top" ? "-bottom-[6px] border-l-0 border-t-0" : "-top-[6px] border-b-0 border-r-0")} />
            <div className="flex gap-2.5">
              {danger && <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />}
              <div className="grid gap-1">
                <p id={`${id}-t`} className="text-sm font-semibold">{title}</p>
                {description && <p id={`${id}-d`} className="text-xs text-muted-foreground">{description}</p>}
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setOpen(false)} className="h-8 rounded-lg px-3 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">Cancel</button>
              <button type="button" onClick={() => { onConfirm(); setOpen(false); }} className={cn("h-8 rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", danger ? "bg-destructive text-white hover:bg-destructive/90" : "bg-primary text-primary-foreground")}>{confirmLabel}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}

export { ConfirmPopover };
