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

interface ButtonClassOptions extends ButtonStyleOptions {
  joined?: boolean;
}

export function buttonDataVariant(
  variant: ButtonVariant = "outline",
): "primary" | "quiet" {
  if (variant === "ghost") {
    return "quiet";
  }
  return "primary";
}

export function buttonContentClassName(className?: string): string {
  return cn(
    "inline-flex items-center justify-center gap-1.5 transition-transform duration-200 group-data-[pressed]:scale-90",
    className,
  );
}

export function buttonClassName(
  { variant = "outline", size = "md", joined = false }: ButtonClassOptions,
  className?: string,
) {
  if (size === "xs" || size === "sm") {
    return cn(
      "focus-ring inline-flex cursor-pointer select-none items-center justify-center gap-1.5 rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
      size === "xs" ? "h-6 px-2.5 text-xs" : "h-7 px-3 text-xs",
      {
        primary:
          "border border-transparent bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200",
        outline:
          "border border-neutral-300 bg-neutral-50 text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700",
        ghost:
          "text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-700/60 dark:hover:text-neutral-100",
      }[variant],
      className,
    );
  }

  return cn(
    "button-base group inline-flex cursor-pointer select-none items-center justify-center font-medium",
    joined &&
      "relative -ml-px first:ml-0 first:rounded-l-lg last:rounded-r-lg",
    {
      "h-8 px-3 text-sm": size === "md",
      "h-8 w-8 shrink-0 rounded-full p-0": size === "icon",
    },
    size === "md" && !joined && "rounded-lg",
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
    { className, variant, size, type = "button", disabled, children, ...props },
    ref,
  ) {
    const isCompact = size === "xs" || size === "sm";
    return (
      <AriaButton
        ref={ref}
        type={type}
        isDisabled={disabled}
        data-variant={buttonDataVariant(variant)}
        className={buttonClassName({ variant, size }, className)}
        {...(props as ComponentProps<typeof AriaButton>)}
      >
        {isCompact ? (
          children
        ) : (
          <span className={buttonContentClassName()}>{children}</span>
        )}
      </AriaButton>
    );
  },
);
