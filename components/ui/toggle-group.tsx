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
          "flex h-9 items-center gap-1 rounded-xl border border-zinc-300 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900",
          className,
        )}
        {...props}
      />
    );
  },
);

type ToggleItemSize = "md" | "icon";
type ToggleItemTone = "default" | "red" | "yellow" | "green" | "sky" | "purple";

const TONE_CLASSES: Record<ToggleItemTone, string> = {
  default:
    "text-zinc-600 data-[state=on]:text-zinc-900 dark:text-zinc-400 dark:data-[state=on]:text-zinc-50",
  red: "text-red-500 data-[state=on]:text-red-400 dark:text-red-400 dark:data-[state=on]:text-red-300",
  yellow:
    "text-yellow-500 data-[state=on]:text-yellow-400 dark:text-yellow-400 dark:data-[state=on]:text-yellow-300",
  green:
    "text-green-500 data-[state=on]:text-green-400 dark:text-green-400 dark:data-[state=on]:text-green-300",
  sky: "text-sky-500 data-[state=on]:text-sky-400 dark:text-sky-400 dark:data-[state=on]:text-sky-300",
  purple:
    "text-purple-500 data-[state=on]:text-purple-400 dark:text-purple-400 dark:data-[state=on]:text-purple-300",
};

type ToggleItemProps = ComponentProps<typeof ToggleGroupPrimitive.Item> & {
  size?: ToggleItemSize;
  tone?: ToggleItemTone;
};

export const ToggleItem = forwardRef<HTMLButtonElement, ToggleItemProps>(
  function ToggleItem(
    { className, size = "md", tone = "default", ...props },
    ref,
  ) {
    return (
      <ToggleGroupPrimitive.Item
        ref={ref}
        className={cn(
          "flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-xs font-medium transition-colors hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent data-[state=on]:bg-zinc-100 data-[state=on]:hover:bg-zinc-200/70 dark:hover:bg-zinc-800/60 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:hover:bg-zinc-700",
          size === "icon" ? "w-6.5 px-0" : "px-3",
          TONE_CLASSES[tone],
          className,
        )}
        {...props}
      />
    );
  },
);
