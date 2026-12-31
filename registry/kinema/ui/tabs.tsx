"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useSprings } from "@/lib/motion";
import { useControllableState } from "@/registry/kinema/hooks/use-controllable-state";

type TabsCtx = { value: string; groupId: string; variant: "pill" | "underline"; direction: number };
const TabsContext = React.createContext<TabsCtx | null>(null);

function useTabs() {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("Tabs parts must be used inside <Tabs>");
  return ctx;
}

/**
 * The active indicator glides between triggers, and panels slide in from
 * the side you are moving towards.
 */
function Tabs({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  variant = "pill",
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & { variant?: "pill" | "underline" }) {
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const groupId = React.useId();
  const order = React.useRef<string[]>([]);
  const [direction, setDirection] = React.useState(0);

  return (
    <TabsContext.Provider value={{ value, groupId, variant, direction }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        value={value}
        onValueChange={(next) => {
          const list = order.current;
          setDirection(list.indexOf(next) > list.indexOf(value) ? 1 : -1);
          setValue(next);
        }}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      >
        <TabsOrder.Provider value={order}>
          <LayoutGroup id={groupId}>{children}</LayoutGroup>
        </TabsOrder.Provider>
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  );
}

const TabsOrder = React.createContext<React.RefObject<string[]>>({ current: [] });

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const { variant } = useTabs();
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "relative inline-flex w-fit items-center",
        variant === "pill" ? "h-10 gap-0.5 rounded-lg bg-muted p-1" : "h-10 gap-1 border-b",
        className
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, value, children, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const spring = useSprings();
  const ctx = useTabs();
  const order = React.useContext(TabsOrder);
  if (!order.current.includes(value)) order.current.push(value);
  const active = ctx.value === value;

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative z-0 inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium outline-none transition-colors duration-200",
        "text-muted-foreground hover:text-foreground data-[state=active]:text-foreground",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    >
      {active && (
        <motion.span
          layoutId="kinema-tab-indicator"
          transition={spring.glide}
          aria-hidden="true"
          className={cn(
            "absolute -z-10",
            ctx.variant === "pill"
              ? "inset-0 rounded-md bg-background shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_rgb(0_0_0/0.04)]"
              : "inset-x-1 -bottom-px h-0.5 rounded-full bg-foreground"
          )}
        />
      )}
      {children}
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({ className, value, children, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  const spring = useSprings();
  const ctx = useTabs();
  return (
    <AnimatePresence mode="popLayout" initial={false} custom={ctx.direction}>
      {ctx.value === value && (
        <TabsPrimitive.Content key={value} value={value} forceMount {...{ asChild: true }} {...props}>
          <motion.div
            data-slot="tabs-content"
            custom={ctx.direction}
            initial={{ opacity: 0, x: ctx.direction * 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: ctx.direction * -16, filter: "blur(4px)" }}
            transition={spring.snappy}
            className={cn("outline-none", className)}
          >
            {children}
          </motion.div>
        </TabsPrimitive.Content>
      )}
    </AnimatePresence>
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
