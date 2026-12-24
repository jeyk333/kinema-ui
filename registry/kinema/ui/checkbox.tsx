"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * The tick draws itself in (stroke animation), the box squishes on press,
 * and indeterminate gets its own dash. CSS only, no JS animation cost.
 */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group peer relative size-[18px] shrink-0 rounded-[5px] border border-input bg-background shadow-xs outline-none transition-[background-color,border-color,box-shadow,transform] duration-200 ease-kinema",
        "focus-visible:ring-[3px] focus-visible:ring-ring/30 active:scale-90",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
        "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator forceMount className="pointer-events-none absolute inset-0 flex items-center justify-center text-primary-foreground">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
          <path
            d="M3.5 8.5l3 3 6-7"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-300 ease-kinema group-data-[state=checked]:[stroke-dashoffset:0] group-data-[state=checked]:delay-75"
          />
          <path
            d="M4 8h8"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="origin-center scale-x-0 transition-transform duration-200 ease-kinema group-data-[state=indeterminate]:scale-x-100"
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
