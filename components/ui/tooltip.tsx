"use client";

import cn from "classnames";
import { Tooltip as TooltipPrimitive } from "radix-ui";
import {
  forwardRef,
  type ComponentProps,
  type ReactNode,
} from "react";

interface TooltipProps
  extends Omit<ComponentProps<typeof TooltipPrimitive.Content>, "content"> {
  content: ReactNode;
  children: ReactNode;
  delay?: number;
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
      ...props
    },
    ref,
  ) {
    return (
      <TooltipPrimitive.Provider delayDuration={delay}>
        <TooltipPrimitive.Root>
          <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
          <TooltipPrimitive.Portal>
            <TooltipPrimitive.Content
              ref={ref}
              side={side}
              sideOffset={sideOffset}
              className={cn(
                "z-50 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-50 shadow-lg dark:bg-zinc-100 dark:text-zinc-900",
                className,
              )}
              {...props}
            >
              {content}
              <TooltipPrimitive.Arrow className="fill-zinc-900 dark:fill-zinc-100" />
            </TooltipPrimitive.Content>
          </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>
    );
  },
);
