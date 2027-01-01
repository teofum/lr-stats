"use client";

import cn from "classnames";
import { ToggleButton as AriaToggleButton } from "react-aria-components";
import { forwardRef, type ComponentProps } from "react";
import {
  buttonClassName,
  type ButtonSize,
  type ButtonVariant,
} from "./button";

interface ToggleButtonProps
  extends Omit<
    ComponentProps<typeof AriaToggleButton>,
    "isSelected" | "defaultSelected" | "onChange" | "isDisabled" | "id"
  > {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
  function ToggleButton(
    {
      className,
      variant = "outline",
      size = "icon",
      pressed,
      defaultPressed,
      onPressedChange,
      disabled,
      id,
      ...props
    },
    ref,
  ) {
    return (
      <AriaToggleButton
        ref={ref}
        id={id}
        isSelected={pressed}
        defaultSelected={defaultPressed}
        onChange={onPressedChange}
        isDisabled={disabled}
        className={cn(
          buttonClassName({ variant, size }),
          "data-[selected]:border-zinc-900 data-[selected]:bg-zinc-900 data-[selected]:text-zinc-50 data-[selected]:hover:bg-zinc-800 dark:data-[selected]:border-zinc-100 dark:data-[selected]:bg-zinc-100 dark:data-[selected]:text-zinc-900 dark:data-[selected]:hover:bg-zinc-200",
          className,
        )}
        {...props}
      />
    );
  },
);
