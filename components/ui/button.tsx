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

export function buttonDataVariant(
  variant: ButtonVariant = "outline",
): "primary" | "secondary" | "quiet" {
  if (variant === "primary") {
    return "primary";
  }
  if (variant === "ghost") {
    return "quiet";
  }
  return "secondary";
}

export function buttonClassName(
  { size = "md" }: ButtonStyleOptions,
  className?: string,
) {
  return cn(
    "button-base inline-flex cursor-pointer select-none items-center justify-center gap-1.5 font-medium data-[pressed]:scale-95",
    {
      "h-6 px-2 text-xs": size === "xs",
      "h-7 px-2.5 text-xs": size === "sm",
      "h-8 px-3 text-sm": size === "md",
      "h-8 w-8 shrink-0 rounded-full p-0": size === "icon",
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
        data-variant={buttonDataVariant(variant)}
        className={buttonClassName({ variant, size }, className)}
        {...(props as ComponentProps<typeof AriaButton>)}
      />
    );
  },
);
