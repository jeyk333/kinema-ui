"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/** Thumb springs across with a small overshoot and stretches while pressed. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer group inline-flex h-6 w-10 shrink-0 items-center rounded-full border border-transparent p-0.5 shadow-xs outline-none transition-colors duration-200",
        "bg-input data-[state=checked]:bg-primary focus-visible:ring-[3px] focus-visible:ring-ring/30",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-[0_1px_3px_rgb(0_0_0/0.25)]",
          "transition-[transform,width] duration-300 [transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)]",
          "data-[state=checked]:translate-x-4 group-active:w-6 group-active:data-[state=checked]:translate-x-3"
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
