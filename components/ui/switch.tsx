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
          "relative h-5 w-9 cursor-pointer rounded-full bg-zinc-300 transition-colors duration-300 hover:enabled:data-[state=unchecked]:bg-zinc-400 data-[state=checked]:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700 dark:hover:enabled:data-[state=unchecked]:bg-zinc-600 dark:data-[state=checked]:bg-zinc-100",
          className,
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform duration-300 data-[state=checked]:translate-x-4.5 dark:bg-zinc-950 dark:data-[state=checked]:bg-zinc-900" />
      </SwitchPrimitive.Root>
    );
  },
);
