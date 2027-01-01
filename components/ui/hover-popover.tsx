"use client";

import cn from "classnames";
import {
  OverlayArrow,
  Tooltip as AriaTooltip,
  TooltipTrigger,
} from "react-aria-components";
import { forwardRef, type ReactNode } from "react";

type HoverPopoverSide = "top" | "right" | "bottom" | "left";

interface HoverPopoverProps {
  content: ReactNode;
  children: ReactNode;
  delay?: number;
  side?: HoverPopoverSide;
  sideOffset?: number;
  className?: string;
}

export const HoverPopover = forwardRef<HTMLDivElement, HoverPopoverProps>(
  function HoverPopover(
    {
      content,
      children,
      delay = 100,
      side = "top",
      sideOffset = 6,
      className,
    },
    ref,
  ) {
    return (
      <TooltipTrigger delay={delay} closeDelay={0}>
        {children}
        <AriaTooltip
          ref={ref}
          placement={side}
          offset={sideOffset + 4}
          className={cn(
            "popover-surface z-50 rounded-xl p-3 outline-none",
            "data-[placement=top]:mb-1.5 data-[placement=bottom]:mt-1.5 data-[placement=left]:mr-1.5 data-[placement=right]:ml-1.5",
            className,
          )}
        >
          {content}
          <OverlayArrow className="leading-none">
            {({ placement }) => (
              <svg
                width={12}
                height={12}
                viewBox="0 0 12 12"
                className={cn(
                  "popover-arrow block",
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
        </AriaTooltip>
      </TooltipTrigger>
    );
  },
);
