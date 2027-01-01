"use client";

import cn from "classnames";
import {
  OverlayArrow,
  Tooltip as AriaTooltip,
  TooltipTrigger,
} from "react-aria-components";
import { forwardRef, type ReactNode } from "react";

type TooltipSide = "top" | "right" | "bottom" | "left";

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  delay?: number;
  side?: TooltipSide;
  sideOffset?: number;
  className?: string;
}

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  function Tooltip(
    {
      content,
      children,
      delay = 400,
      className,
      side = "top",
      sideOffset = 6,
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
            "z-50 max-w-38 rounded-lg bg-accent-600 px-2 py-1 text-sm text-white shadow-lg outline-none transition duration-200 data-[entering]:opacity-0 data-[exiting]:opacity-0",
            className,
          )}
        >
          {content}
          <OverlayArrow className="leading-none">
            {({ placement }) => (
              <svg
                width={8}
                height={8}
                viewBox="0 0 8 8"
                className={cn(
                  "block fill-accent-600",
                  placement === "bottom" && "rotate-180",
                  placement === "left" && "-rotate-90",
                  placement === "right" && "rotate-90",
                )}
                aria-hidden="true"
              >
                <path d="M0 0 L4 4 L8 0" />
              </svg>
            )}
          </OverlayArrow>
        </AriaTooltip>
      </TooltipTrigger>
    );
  },
);
