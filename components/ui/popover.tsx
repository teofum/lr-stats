"use client";

import cn from "classnames";
import {
  DialogTrigger,
  OverlayArrow,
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
  showArrow?: boolean;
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
      showArrow = true,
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
          offset={sideOffset + (showArrow ? 4 : 0)}
          containerPadding={collisionPadding}
          className={cn(
            "popover-surface z-50 rounded-xl p-3 outline-none",
            showArrow &&
              "data-[placement=top]:mb-1.5 data-[placement=bottom]:mt-1.5 data-[placement=left]:mr-1.5 data-[placement=right]:ml-1.5",
            className,
          )}
        >
          {children}
          {showArrow && (
            <OverlayArrow>
              {({ placement }) => (
                <svg
                  width={12}
                  height={12}
                  viewBox="0 0 12 12"
                  className={cn(
                    "popover-arrow",
                    placement === "bottom" && "rotate-180",
                    placement === "left" && "-rotate-90",
                    placement === "right" && "rotate-90",
                  )}
                  aria-hidden="true"
                >
                  <path d="M0 0 L6 6 L12 0" />
                </svg>
              )}
            </OverlayArrow>
          )}
        </AriaPopover>
      </DialogTrigger>
    );
  },
);
