"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

const buttonVariants = cva(
  "group/btn relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap text-sm font-medium select-none outline-none transition-[background-color,color,box-shadow,transform,translate] duration-150 ease-kinema focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[var(--kinema-press)] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.12)] hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        outline:
          "border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        soft: "bg-primary/10 text-primary hover:bg-primary/15 dark:bg-primary/15 dark:hover:bg-primary/20",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive/40",
        link: "text-foreground underline-offset-4 hover:underline active:scale-100",
        /** A band of light sweeps across on hover. */
        shine:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_1px_2px_rgb(0_0_0/0.15)] before:absolute before:inset-y-0 before:-left-1/2 before:-z-0 before:w-1/2 before:-skew-x-12 before:bg-gradient-to-r before:from-transparent before:via-white/35 before:to-transparent before:transition-[left] before:duration-700 before:ease-kinema hover:before:left-[120%]",
        /** Soft halo in the accent colour that brightens on hover. */
        glow:
          "bg-primary text-primary-foreground shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_80%,white),0_6px_20px_-6px_color-mix(in_oklch,var(--primary)_70%,transparent)] hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_80%,white),0_10px_32px_-4px_color-mix(in_oklch,var(--primary)_85%,transparent)]",
        /** A physical key: sits on a ledge and presses down into it. */
        push:
          "mb-1 bg-primary text-primary-foreground shadow-[0_4px_0_0_color-mix(in_oklch,var(--primary)_55%,black)] hover:-translate-y-px hover:shadow-[0_5px_0_0_color-mix(in_oklch,var(--primary)_55%,black)] active:translate-y-[3px] active:scale-100 active:shadow-[0_1px_0_0_color-mix(in_oklch,var(--primary)_55%,black)]",
        /** A slowly turning gradient border. */
        aurora:
          "border-2 border-transparent text-foreground [background:linear-gradient(var(--background),var(--background))_padding-box,conic-gradient(from_var(--kinema-angle),var(--primary),oklch(0.75_0.17_330),oklch(0.8_0.15_200),var(--primary))_border-box] animate-[kinema-turn_4s_linear_infinite] hover:[animation-duration:1.5s]",
      },
      size: {
        sm: "h-8 px-3 text-[13px]",
        default: "h-10 px-4",
        lg: "h-11 px-6 text-[15px]",
        icon: "size-10",
      },
      shape: {
        default: "rounded-md",
        pill: "rounded-full",
        square: "rounded-none",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  }
);

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows a spinner, keeps the button's width and blocks clicks. */
  loading?: boolean;
  /** Optional label read while loading, e.g. "Saving". */
  loadingText?: string;
  /** Icon after the label. It nudges forward on hover. */
  trailingIcon?: React.ReactNode;
}

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="animate-spin">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  trailingIcon,
  loading = false,
  loadingText,
  disabled,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const spring = useSprings();
  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={cn(buttonVariants({ variant, size, shape, className }))} {...props}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, shape, className }))}
      disabled={disabled}
      aria-busy={loading || undefined}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...props}
    >
      {/* Content stays in the layout (invisible) so the width never jumps. */}
      <motion.span
        className="inline-flex items-center gap-2"
        animate={{ opacity: loading ? 0 : 1, y: loading ? -6 : 0 }}
        transition={spring.snappy}
      >
        {children}
        {trailingIcon && (
          <span data-icon="trailing" className="inline-flex transition-transform duration-300 ease-kinema group-hover/btn:translate-x-0.5">
            {trailingIcon}
          </span>
        )}
      </motion.span>
      <AnimatePresence>
        {loading && (
          <motion.span
            className="absolute inset-0 inline-flex items-center justify-center gap-2"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={spring.snappy}
          >
            <Spinner />
            {loadingText ? <span>{loadingText}</span> : <span className="sr-only">Loading</span>}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export { Button, buttonVariants };
