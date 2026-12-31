"use client";

import cn from "classnames";
import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import {
  forwardRef,
  type ComponentProps,
  type ReactNode,
} from "react";

type SelectProps = Omit<ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  placeholder?: string;
  triggerProps?: Omit<ComponentProps<typeof SelectPrimitive.Trigger>, "children">;
  contentProps?: Partial<ComponentProps<typeof SelectPrimitive.Content>>;
  viewportClassName?: string;
  children: ReactNode;
};

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  function Select(
    {
      placeholder = "Select…",
      triggerProps,
      contentProps,
      viewportClassName,
      children,
      ...props
    },
    ref,
  ) {
    return (
      <SelectPrimitive.Root {...props}>
        <SelectPrimitive.Trigger
          ref={ref}
          {...triggerProps}
          className={cn(
            "flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-left text-sm text-zinc-900 shadow-sm outline-none transition-colors hover:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-60 data-[placeholder]:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:data-[placeholder]:text-zinc-500",
            triggerProps?.className,
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-zinc-500"
              aria-hidden="true"
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            align="start"
            {...contentProps}
            className={cn(
              "z-50 max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
              contentProps?.className,
            )}
          >
            <SelectPrimitive.Viewport className={cn("p-1", viewportClassName)}>
              {children}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    );
  },
);

type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item>;

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(
  function SelectItem({ className, children, value, ...props }, ref) {
    return (
      <SelectPrimitive.Item
        ref={ref}
        value={value}
        className={cn(
          "relative flex cursor-pointer select-none items-center rounded-[7px] py-1.5 pl-8 pr-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-zinc-100 dark:data-[highlighted]:bg-zinc-800",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ItemIndicator className="absolute left-2 inline-flex items-center">
          <Check className="h-4 w-4" aria-hidden="true" />
        </SelectPrimitive.ItemIndicator>
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      </SelectPrimitive.Item>
    );
  },
);
