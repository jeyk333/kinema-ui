"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

type Option = { value: string; label: React.ReactNode; disabled?: boolean };

/**
 * A compact single-choice switcher (view modes, time ranges). Uses radio
 * semantics, so arrow keys move the selection and screen readers announce it.
 */
function SegmentedControl({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  size = "default",
  className,
  "aria-label": ariaLabel,
}: {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "default";
  className?: string;
  "aria-label"?: string;
}) {
  const spring = useSprings();
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? options[0]?.value ?? "",
    onChange: onValueChange,
  });
  const id = React.useId();

  return (
    <LayoutGroup id={id}>
      <RadioGroupPrimitive.Root
        data-slot="segmented-control"
        value={value}
        onValueChange={setValue}
        orientation="horizontal"
        aria-label={ariaLabel}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-lg bg-muted p-1",
          size === "sm" ? "h-8" : "h-10",
          className
        )}
      >
        {options.map((o) => (
          <RadioGroupPrimitive.Item
            key={o.value}
            value={o.value}
            disabled={o.disabled}
            className={cn(
              "relative z-0 inline-flex h-full items-center justify-center rounded-md px-3 font-medium outline-none transition-colors",
              size === "sm" ? "text-xs" : "text-sm",
              "text-muted-foreground hover:text-foreground data-[state=checked]:text-foreground",
              "focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:opacity-50 active:scale-[0.96] transition-transform"
            )}
          >
            {value === o.value && (
              <motion.span
                layoutId="kinema-segment"
                transition={spring.glide}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-md bg-background shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]"
              />
            )}
            {o.label}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </LayoutGroup>
  );
}

export { SegmentedControl };
