"use client";

import cn from "classnames";
import { ToggleButton as AriaToggleButton } from "react-aria-components";
import { forwardRef, type ComponentProps } from "react";
import {
  buttonClassName,
  buttonDataVariant,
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
        data-variant={buttonDataVariant(variant)}
        className={cn(buttonClassName({ variant, size }), className)}
        {...props}
      />
    );
  },
);
