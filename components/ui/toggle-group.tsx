"use client";

import cn from "classnames";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { forwardRef, type ComponentProps } from "react";

type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive.Root>;

export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(
  function ToggleGroup({ className, ...props }, ref) {
    return (
      <ToggleGroupPrimitive.Root
        ref={ref}
        className={cn(
          "flex h-9 items-center gap-1 rounded-[11px] border border-zinc-300 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900",
          className,
        )}
        {...props}
      />
    );
  },
);

type ToggleItemProps = ComponentProps<typeof ToggleGroupPrimitive.Item>;

export const ToggleItem = forwardRef<HTMLButtonElement, ToggleItemProps>(
  function ToggleItem({ className, ...props }, ref) {
    return (
      <ToggleGroupPrimitive.Item
        ref={ref}
        className={cn(
          "flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent data-[state=on]:bg-zinc-100 data-[state=on]:text-zinc-900 data-[state=on]:hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50 dark:data-[state=on]:hover:bg-zinc-700",
          className,
        )}
        {...props}
      />
    );
  },
);
