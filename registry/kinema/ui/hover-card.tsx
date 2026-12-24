"use client";

import * as React from "react";
import { HoverCard as HoverCardPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/** Rich preview on hover or focus, e.g. a profile behind an @handle. */
function HoverCard({ openDelay = 250, closeDelay = 150, ...props }: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root openDelay={openDelay} closeDelay={closeDelay} {...props} />;
}
const HoverCardTrigger = HoverCardPrimitive.Trigger;

function HoverCardContent({ className, align = "center", sideOffset = 8, ...props }: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        className={cn("kinema-pop z-50 w-72 rounded-xl border bg-popover p-4 text-popover-foreground shadow-[0_16px_40px_-12px_rgb(0_0_0/0.25)] outline-none", className)}
        style={{ transformOrigin: "var(--radix-hover-card-content-transform-origin)" }}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  );
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
