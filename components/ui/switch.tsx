"use client";

import cn from "classnames";
import { Switch as SwitchPrimitive } from "radix-ui";
import { forwardRef, type ComponentProps } from "react";

type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root>;

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch({ className, ...props }, ref) {
    return (
      <SwitchPrimitive.Root
        ref={ref}
        className={cn(
          "relative h-5 w-9 rounded-full bg-zinc-300 transition-colors hover:enabled:data-[state=unchecked]:bg-zinc-400 data-[state=checked]:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700 dark:hover:enabled:data-[state=unchecked]:bg-zinc-600 dark:data-[state=checked]:bg-zinc-100",
          className,
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb className="absolute left-0.5 top-0.5 block h-4 w-4 rounded-full bg-white shadow-sm transition-all data-[state=checked]:left-4.5 dark:bg-zinc-950 dark:data-[state=checked]:bg-zinc-900" />
      </SwitchPrimitive.Root>
    );
  },
);
