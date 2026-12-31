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
          offset={sideOffset + 5}
          className={cn(
            "z-50 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-50 shadow-lg dark:bg-zinc-100 dark:text-zinc-900",
            className,
          )}
        >
          {content}
          <OverlayArrow className="leading-none">
            {({ placement }) => (
              <svg
                width={10}
                height={5}
                viewBox="0 0 30 10"
                preserveAspectRatio="none"
                className={cn(
                  "block fill-zinc-900 dark:fill-zinc-100",
                  placement === "bottom" && "rotate-180",
                  placement === "left" && "-rotate-90",
                  placement === "right" && "rotate-90",
                )}
                aria-hidden="true"
              >
                <polygon points="0,0 30,0 15,10" />
              </svg>
            )}
          </OverlayArrow>
        </AriaTooltip>
      </TooltipTrigger>
    );
  },
);
