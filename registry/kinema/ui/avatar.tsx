"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Avatar({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn("relative flex size-9 shrink-0 overflow-hidden rounded-full ring-2 ring-background", className)}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover animate-[kinema-fade-in_300ms_ease-out]", className)}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center bg-muted text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Overlapping stack that fans out on hover. Shows "+N" past `max`. */
function AvatarGroup({
  max = 4,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { max?: number }) {
  const items = React.Children.toArray(children);
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  return (
    <div data-slot="avatar-group" className={cn("group/avatars flex items-center", className)} {...props}>
      {shown.map((child, i) => (
        <div
          key={i}
          className="-ml-2 transition-[margin] duration-300 ease-kinema first:ml-0 group-hover/avatars:-ml-0.5"
        >
          {child}
        </div>
      ))}
      {rest > 0 && (
        <div className="-ml-2 flex size-9 items-center justify-center rounded-full bg-muted text-xs font-medium ring-2 ring-background transition-[margin] duration-300 ease-kinema group-hover/avatars:-ml-0.5">
          +{rest}
        </div>
      )}
    </div>
  );
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup };
