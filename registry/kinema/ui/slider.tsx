"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

/**
 * Thumbs grow while dragged and show their value in a bubble.
 * Pass `formatValue` for units, e.g. (v) => `${v}%`.
 */
function Slider({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  formatValue = (v: number) => String(v),
  showValue = "active",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  formatValue?: (v: number) => string;
  /** When to show the value bubble. */
  showValue?: "active" | "always" | "never";
}) {
  const [values, setValues] = useControllableState<number[]>({
    value: valueProp,
    defaultValue: defaultValue ?? [min],
    onChange: onValueChange,
  });

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={values}
      onValueChange={setValues}
      min={min}
      max={max}
      className={cn(
        "group/slider relative flex w-full touch-none items-center select-none py-2 data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5">
        <SliderPrimitive.Range className="absolute h-full bg-primary data-[orientation=vertical]:w-full" />
      </SliderPrimitive.Track>
      {values.map((v, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-valuetext={formatValue(v)}
          aria-label={ariaLabel ? (values.length > 1 ? `${ariaLabel} ${i === 0 ? "minimum" : "maximum"}` : ariaLabel) : undefined}
          aria-labelledby={ariaLabel ? undefined : ariaLabelledby}
          className={cn(
            "group/thumb relative block size-[18px] rounded-full border-2 border-primary bg-background shadow-sm outline-none",
            "transition-[transform,box-shadow] duration-200 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)]",
            "hover:scale-110 focus-visible:ring-[4px] focus-visible:ring-ring/30 active:scale-125 data-[disabled]:pointer-events-none"
          )}
        >
          {showValue !== "never" && (
            <span
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-primary-foreground tabular-nums shadow",
                "transition-[opacity,transform] duration-200 ease-kinema",
                showValue === "always"
                  ? "opacity-100"
                  : "translate-y-1 scale-90 opacity-0 group-hover/thumb:translate-y-0 group-hover/thumb:scale-100 group-hover/thumb:opacity-100 group-focus-visible/thumb:translate-y-0 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:opacity-100 group-active/thumb:translate-y-0 group-active/thumb:scale-[0.8] group-active/thumb:opacity-100"
              )}
            >
              {formatValue(v)}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
