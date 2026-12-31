"use client";

import cn from "classnames";
import { Toggle as TogglePrimitive } from "radix-ui";
import { forwardRef, type ComponentProps } from "react";
import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from "./button";

interface ToggleButtonProps extends ComponentProps<typeof TogglePrimitive.Root> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
  function ToggleButton(
    { className, variant = "outline", size = "icon", ...props },
    ref,
  ) {
    return (
      <TogglePrimitive.Root
        ref={ref}
        className={cn(
          buttonClassName({ variant, size }),
          "data-[state=on]:border-zinc-900 data-[state=on]:bg-zinc-900 data-[state=on]:text-zinc-50 data-[state=on]:hover:bg-zinc-800 dark:data-[state=on]:border-zinc-100 dark:data-[state=on]:bg-zinc-100 dark:data-[state=on]:text-zinc-900 dark:data-[state=on]:hover:bg-zinc-200",
          className,
        )}
        {...props}
      />
    );
  },
);
