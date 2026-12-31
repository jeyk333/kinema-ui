"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, motion, useAnimate } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

const DialogContext = React.createContext<{ open: boolean; dismissible: boolean }>({ open: false, dismissible: true });

/**
 * Springs up from where it will settle. Set `dismissible={false}` for flows the
 * user must finish: outside clicks and Escape then give a gentle shake
 * instead of silently doing nothing.
 */
function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  dismissible = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root> & { dismissible?: boolean }) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  return (
    <DialogContext.Provider value={{ open, dismissible }}>
      <DialogPrimitive.Root data-slot="dialog" open={open} onOpenChange={setOpen} {...props} />
    </DialogContext.Provider>
  );
}

const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

function DialogContent({
  className,
  children,
  showClose = true,
  onInteractOutside,
  onEscapeKeyDown,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { showClose?: boolean }) {
  const spring = useSprings();
  const { open, dismissible } = React.useContext(DialogContext);
  const [scope, animate] = useAnimate();

  const refuse = (e: Event) => {
    e.preventDefault();
    if (scope.current) animate(scope.current, { x: [0, -8, 7, -5, 3, 0] }, { duration: 0.4 });
  };

  return (
    <AnimatePresence>
      {open && (
        <DialogPrimitive.Portal forceMount>
          <DialogPrimitive.Overlay forceMount {...{ asChild: true }}>
            <motion.div
              data-slot="dialog-overlay"
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          </DialogPrimitive.Overlay>
          <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
            <DialogPrimitive.Content
              forceMount
              {...{ asChild: true }}
              onInteractOutside={(e) => {
                onInteractOutside?.(e);
                if (!dismissible) refuse(e as unknown as Event);
              }}
              onEscapeKeyDown={(e) => {
                onEscapeKeyDown?.(e);
                if (!dismissible) refuse(e);
              }}
              {...props}
            >
              <motion.div
                ref={scope}
                data-slot="dialog-content"
                className={cn(
                  "pointer-events-auto relative grid w-full max-w-lg gap-4 rounded-xl border bg-card p-6 text-card-foreground shadow-[0_24px_64px_-12px_rgb(0_0_0/0.25)] outline-none",
                  className
                )}
                initial={{ opacity: 0, scale: 0.94, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.97, y: 6, filter: "blur(4px)", transition: { duration: 0.15 } }}
                transition={spring.gentle}
              >
                {children}
                {showClose && (
                  <DialogPrimitive.Close className="absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30 active:scale-90">
                    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <span className="sr-only">Close</span>
                  </DialogPrimitive.Close>
                )}
              </motion.div>
            </DialogPrimitive.Content>
          </div>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5 pr-8", className)} {...props} />;
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn("text-lg font-semibold tracking-tight", className)} {...props} />;
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };
