"use client";

import cn from "classnames";
import {
  DialogTrigger,
  Popover as AriaPopover,
  Pressable,
  type Placement,
} from "react-aria-components";
import {
  forwardRef,
  type ReactElement,
  type ReactNode,
} from "react";

type PopoverAlign = "start" | "center" | "end";
type PopoverSide = "top" | "right" | "bottom" | "left";

interface PopoverProps {
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: PopoverAlign;
  side?: PopoverSide;
  sideOffset?: number;
  collisionPadding?: number;
  className?: string;
}

function popoverPlacement(
  side: PopoverSide = "bottom",
  align: PopoverAlign = "center",
): Placement {
  return (align === "center" ? side : `${side} ${align}`) as Placement;
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(
  function Popover(
    {
      trigger,
      children,
      open,
      defaultOpen,
      onOpenChange,
      className,
      align = "center",
      side = "bottom",
      sideOffset = 6,
      collisionPadding,
    },
    ref,
  ) {
    return (
      <DialogTrigger
        isOpen={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <Pressable>
          {trigger as React.ComponentProps<typeof Pressable>["children"]}
        </Pressable>
        <AriaPopover
          ref={ref}
          placement={popoverPlacement(side, align)}
          offset={sideOffset}
          containerPadding={collisionPadding}
          className={cn(
            "z-50 rounded-xl border border-zinc-200 bg-white shadow-lg outline-none dark:border-zinc-700 dark:bg-zinc-900",
            className,
          )}
        >
          {children}
        </AriaPopover>
      </DialogTrigger>
    );
  },
);
