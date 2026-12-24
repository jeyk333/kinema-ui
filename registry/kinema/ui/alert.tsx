"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

const alertVariants = cva("relative flex gap-3 rounded-lg border p-4 text-sm [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0", {
  variants: {
    variant: {
      default: "bg-card text-card-foreground [&>svg]:text-muted-foreground",
      info: "border-ring/30 bg-ring/8 [&>svg]:text-ring",
      success: "border-success/30 bg-success/8 [&>svg]:text-success",
      warning: "border-warning/35 bg-warning/10 [&>svg]:text-warning",
      destructive: "border-destructive/30 bg-destructive/8 [&>svg]:text-destructive",
    },
  },
  defaultVariants: { variant: "default" },
});

const icons = {
  default: <path d="M8 7v4M8 5h.01M14 8A6 6 0 112 8a6 6 0 0112 0z" />,
  info: <path d="M8 7v4M8 5h.01M14 8A6 6 0 112 8a6 6 0 0112 0z" />,
  success: <path d="M5.5 8.2l1.8 1.8 3.2-3.6M14 8A6 6 0 112 8a6 6 0 0112 0z" />,
  warning: <path d="M8 6v3M8 11h.01M7.1 2.6L1.7 12a1 1 0 00.9 1.5h10.8a1 1 0 00.9-1.5L8.9 2.6a1 1 0 00-1.8 0z" />,
  destructive: <path d="M8 5v3.5M8 11h.01M14 8A6 6 0 112 8a6 6 0 0112 0z" />,
};

/**
 * Inline message with a status colour and icon. Pass `onDismiss` (or
 * `dismissible`) to show a close button; it collapses away smoothly.
 */
export function Alert({
  variant,
  title,
  children,
  action,
  dismissible,
  onDismiss,
  className,
}: VariantProps<typeof alertVariants> & {
  title?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}) {
  const spring = useSprings();
  const [open, setOpen] = React.useState(true);
  const v = variant ?? "default";
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          data-slot="alert"
          role={v === "destructive" || v === "warning" ? "alert" : "status"}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
          transition={spring.gentle}
          className="overflow-hidden"
        >
          <div className={cn(alertVariants({ variant }), className)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {icons[v]}
            </svg>
            <div className="grid flex-1 gap-1">
              {title && <p className="font-medium leading-5">{title}</p>}
              {children && <div className="text-muted-foreground">{children}</div>}
              {action && <div className="mt-2 flex gap-2">{action}</div>}
            </div>
            {(dismissible || onDismiss) && (
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => {
                  setOpen(false);
                  onDismiss?.();
                }}
                className="-mt-1 -mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground active:scale-90"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { alertVariants };
