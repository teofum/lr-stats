"use client";

import cn from "classnames";
import { Button as AriaButton } from "react-aria-components";
import { forwardRef, type ComponentProps } from "react";

export type ButtonVariant = "primary" | "outline" | "ghost";
export type ButtonSize = "xs" | "sm" | "md" | "icon";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function buttonClassName(
  { variant = "outline", size = "md" }: ButtonStyleOptions,
  className?: string,
) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-60",
    {
      "bg-zinc-900 text-zinc-50 shadow-sm hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200":
        variant === "primary",
      "border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800":
        variant === "outline",
      "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100":
        variant === "ghost",
    },
    {
      "h-6 px-2 text-xs": size === "xs",
      "h-8 px-2.5 text-xs": size === "sm",
      "h-9 px-3 text-sm": size === "md",
      "h-9 w-9 shrink-0": size === "icon",
    },
    className,
  );
}

export interface ButtonProps
  extends Omit<ComponentProps<"button">, "disabled">,
    ButtonStyleOptions {
  disabled?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant, size, type = "button", disabled, ...props },
    ref,
  ) {
    return (
      <AriaButton
        ref={ref}
        type={type}
        isDisabled={disabled}
        className={buttonClassName({ variant, size }, className)}
        {...(props as ComponentProps<typeof AriaButton>)}
      />
    );
  },
);
