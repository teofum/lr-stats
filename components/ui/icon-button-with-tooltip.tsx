"use client";

import type { ComponentProps, ReactNode } from "react";
import { Button, type ButtonProps } from "./button";
import { ToggleButton } from "./toggle-button";
import { Tooltip } from "./tooltip";

type TooltipSide = "top" | "right" | "bottom" | "left";

interface IconButtonWithTooltipProps
  extends Omit<ButtonProps, "children" | "aria-label" | "size"> {
  label: string;
  children: ReactNode;
  tooltipSide?: TooltipSide;
}

export function IconButtonWithTooltip({
  label,
  children,
  tooltipSide,
  variant = "ghost",
  ...props
}: IconButtonWithTooltipProps) {
  return (
    <Tooltip content={label} side={tooltipSide}>
      <Button
        variant={variant}
        size="icon"
        aria-label={label}
        {...props}
      >
        {children}
      </Button>
    </Tooltip>
  );
}

interface ToggleIconButtonWithTooltipProps
  extends Omit<ComponentProps<typeof ToggleButton>, "children" | "aria-label" | "size"> {
  label: string;
  children: ReactNode;
  tooltipSide?: TooltipSide;
}

export function ToggleIconButtonWithTooltip({
  label,
  children,
  tooltipSide,
  variant = "outline",
  ...props
}: ToggleIconButtonWithTooltipProps) {
  return (
    <Tooltip content={label} side={tooltipSide}>
      <span className="inline-flex">
        <ToggleButton
          variant={variant}
          size="icon"
          aria-label={label}
          {...props}
        >
          {children}
        </ToggleButton>
      </span>
    </Tooltip>
  );
}
