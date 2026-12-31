"use client";

import * as React from "react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { AnimatePresence, motion, type PanInfo } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

type Side = "top" | "right" | "bottom" | "left";
const SheetContext = React.createContext<{ open: boolean; setOpen: (o: boolean) => void }>({
  open: false,
  setOpen: () => {},
});

function Sheet({ open: openProp, defaultOpen = false, onOpenChange, ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  return (
    <SheetContext.Provider value={{ open, setOpen }}>
      <SheetPrimitive.Root data-slot="sheet" open={open} onOpenChange={setOpen} {...props} />
    </SheetContext.Provider>
  );
}

const SheetTrigger = SheetPrimitive.Trigger;
const SheetClose = SheetPrimitive.Close;

const offscreen: Record<Side, { x?: string; y?: string }> = {
  right: { x: "100%" },
  left: { x: "-100%" },
  top: { y: "-100%" },
  bottom: { y: "100%" },
};

const placement: Record<Side, string> = {
  right: "inset-y-0 right-0 h-full w-[min(26rem,100vw-2rem)] border-l rounded-l-xl",
  left: "inset-y-0 left-0 h-full w-[min(26rem,100vw-2rem)] border-r rounded-r-xl",
  top: "inset-x-0 top-0 max-h-[85vh] border-b rounded-b-xl",
  bottom: "inset-x-0 bottom-0 max-h-[85vh] border-t rounded-t-xl",
};

/**
 * Slides in from any edge. Drag or swipe it back towards its edge to close,
 * with rubber-banding the other way. A grab handle shows on top/bottom sheets.
 */
function SheetContent({
  side = "right",
  className,
  children,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { side?: Side }) {
  const spring = useSprings();
  const { open, setOpen } = React.useContext(SheetContext);
  const axis = side === "left" || side === "right" ? "x" : "y";
  const sign = side === "right" || side === "bottom" ? 1 : -1;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const offset = info.offset[axis] * sign;
    const velocity = info.velocity[axis] * sign;
    if (offset > 120 || velocity > 600) setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <SheetPrimitive.Portal forceMount>
          <SheetPrimitive.Overlay forceMount {...{ asChild: true }}>
            <motion.div
              className="fixed inset-0 z-50 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          </SheetPrimitive.Overlay>
          <SheetPrimitive.Content forceMount {...{ asChild: true }} {...props}>
            <motion.div
              data-slot="sheet-content"
              className={cn(
                "fixed z-50 flex flex-col gap-4 bg-card p-6 text-card-foreground shadow-2xl outline-none",
                placement[side],
                className
              )}
              initial={offscreen[side]}
              animate={{ x: 0, y: 0 }}
              exit={{ ...offscreen[side], transition: { ...spring.gentle, stiffness: 400 } }}
              transition={spring.gentle}
              drag={axis}
              dragDirectionLock
              dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
              dragElastic={sign === 1 ? { [axis === "x" ? "right" : "bottom"]: 0.9, [axis === "x" ? "left" : "top"]: 0.05 } : { [axis === "x" ? "left" : "top"]: 0.9, [axis === "x" ? "right" : "bottom"]: 0.05 }}
              onDragEnd={onDragEnd}
            >
              {axis === "y" && (
                <div
                  aria-hidden="true"
                  className={cn("mx-auto h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/30", side === "top" && "order-last")}
                />
              )}
              {children}
            </motion.div>
          </SheetPrimitive.Content>
        </SheetPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1.5", className)} {...props} />;
}
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mt-auto flex flex-col gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}
function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title className={cn("text-lg font-semibold tracking-tight", className)} {...props} />;
}
function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription };
