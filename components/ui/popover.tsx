"use client";

import cn from "classnames";
import { Popover as PopoverPrimitive } from "radix-ui";
import {
  forwardRef,
  type ComponentProps,
  type ReactNode,
} from "react";

type PopoverContentProps = ComponentProps<typeof PopoverPrimitive.Content>;

interface PopoverProps extends Omit<PopoverContentProps, "children"> {
  trigger: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(
  function Popover(
    {
      trigger,
      children,
      open,
      onOpenChange,
      className,
      align = "center",
      sideOffset = 6,
      ...props
    },
    ref,
  ) {
    return (
      <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
        <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            ref={ref}
            align={align}
            sideOffset={sideOffset}
            className={cn(
              "z-50 rounded-xl border border-zinc-200 bg-white shadow-lg outline-none dark:border-zinc-700 dark:bg-zinc-900",
              className,
            )}
            {...props}
          >
            {children}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
