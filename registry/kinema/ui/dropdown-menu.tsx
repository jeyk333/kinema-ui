"use client";

import * as React from "react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import { LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";

/* One highlight per menu surface that glides between items as you move. */
const HighlightContext = React.createContext<{ active: string | null; setActive: React.Dispatch<React.SetStateAction<string | null>> } | null>(null);

function Surface({ children }: { children: React.ReactNode }) {
  const [active, setActive] = React.useState<string | null>(null);
  const id = React.useId();
  return (
    <HighlightContext.Provider value={{ active, setActive }}>
      <LayoutGroup id={id}>{children}</LayoutGroup>
    </HighlightContext.Provider>
  );
}

function useHighlight() {
  const spring = useSprings();
  const ctx = React.useContext(HighlightContext);
  const id = React.useId();
  const on = ctx?.active === id;
  const bind = {
    onFocus: () => ctx?.setActive(id),
    onBlur: () => ctx?.setActive((cur) => (cur === id ? null : cur)),
  };
  const layer = on ? (
    <motion.span
      layoutId="kinema-menu-highlight"
      aria-hidden="true"
      transition={spring.glide}
      className="absolute inset-0 -z-10 rounded-md bg-accent"
    />
  ) : null;
  return { bind, layer };
}

const itemBase =
  "relative isolate flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";

const DropdownMenu = MenuPrimitive.Root;
const DropdownMenuTrigger = MenuPrimitive.Trigger;
const DropdownMenuGroup = MenuPrimitive.Group;
const DropdownMenuSub = MenuPrimitive.Sub;
const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;

const surfaceClass =
  "kinema-pop z-50 min-w-48 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.2)]";

function DropdownMenuContent({ className, sideOffset = 6, children, ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content data-slot="dropdown-menu-content" sideOffset={sideOffset} className={cn(surfaceClass, className)} {...props}>
        <Surface>{children}</Surface>
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Item> & { inset?: boolean; variant?: "default" | "destructive" }) {
  const { bind, layer } = useHighlight();
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(itemBase, inset && "pl-8", variant === "destructive" && "text-destructive [&_svg]:!text-destructive", className)}
      {...bind}
      {...props}
    >
      {layer}
      {children}
    </MenuPrimitive.Item>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="!text-foreground">
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="[stroke-dasharray:1] animate-[kinema-draw_260ms_ease-out]" />
    </svg>
  );
}

function DropdownMenuCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  const { bind, layer } = useHighlight();
  return (
    <MenuPrimitive.CheckboxItem className={cn(itemBase, "pl-8", className)} {...bind} {...props}>
      {layer}
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <MenuPrimitive.ItemIndicator>
          <Check />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.RadioItem>) {
  const { bind, layer } = useHighlight();
  return (
    <MenuPrimitive.RadioItem className={cn(itemBase, "pl-8", className)} {...bind} {...props}>
      {layer}
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <MenuPrimitive.ItemIndicator>
          <span className="block size-2 rounded-full bg-foreground animate-[kinema-fade-in_200ms_ease-out]" />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuLabel({ className, inset, ...props }: React.ComponentProps<typeof MenuPrimitive.Label> & { inset?: boolean }) {
  return <MenuPrimitive.Label className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", inset && "pl-8", className)} {...props} />;
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("ml-auto pl-4 text-xs tracking-widest text-muted-foreground", className)} {...props} />;
}

function DropdownMenuSubTrigger({ className, inset, children, ...props }: React.ComponentProps<typeof MenuPrimitive.SubTrigger> & { inset?: boolean }) {
  const { bind, layer } = useHighlight();
  return (
    <MenuPrimitive.SubTrigger className={cn(itemBase, inset && "pl-8", className)} {...bind} {...props}>
      {layer}
      {children}
      <svg viewBox="0 0 16 16" className="ml-auto" aria-hidden="true">
        <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>
    </MenuPrimitive.SubTrigger>
  );
}

function DropdownMenuSubContent({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.SubContent>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent className={cn(surfaceClass, className)} {...props}>
        <Surface>{children}</Surface>
      </MenuPrimitive.SubContent>
    </MenuPrimitive.Portal>
  );
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
