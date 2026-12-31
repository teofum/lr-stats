"use client";

import cn from "classnames";
import { Tabs as TabsPrimitive } from "radix-ui";
import { forwardRef, type ComponentProps } from "react";

type TabsProps = ComponentProps<typeof TabsPrimitive.Root>;

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { className, ...props },
  ref,
) {
  return (
    <TabsPrimitive.Root
      ref={ref}
      className={cn(className)}
      {...props}
    />
  );
});

type TabsListProps = ComponentProps<typeof TabsPrimitive.List>;

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  function TabsList({ className, ...props }, ref) {
    return (
      <TabsPrimitive.List
        ref={ref}
        className={cn(
          "inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900",
          className,
        )}
        {...props}
      />
    );
  },
);

type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Trigger>;

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  function TabsTrigger({ className, ...props }, ref) {
    return (
      <TabsPrimitive.Trigger
        ref={ref}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-zinc-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm dark:text-zinc-400 dark:data-[state=active]:bg-zinc-800 dark:data-[state=active]:text-zinc-50",
          className,
        )}
        {...props}
      />
    );
  },
);

type TabsContentProps = ComponentProps<typeof TabsPrimitive.Content>;

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  function TabsContent({ className, ...props }, ref) {
    return (
      <TabsPrimitive.Content
        ref={ref}
        className={cn("focus-visible:outline-none", className)}
        {...props}
      />
    );
  },
);
