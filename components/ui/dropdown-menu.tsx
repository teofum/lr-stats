"use client";

import cn from "classnames";
import {
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  type Placement,
} from "react-aria-components";
import { forwardRef, type ReactNode } from "react";

type DropdownMenuAlign = "start" | "center" | "end";
type DropdownMenuSide = "top" | "right" | "bottom" | "left";

interface DropdownMenuProps {
  trigger: ReactNode;
  children: ReactNode;
  align?: DropdownMenuAlign;
  side?: DropdownMenuSide;
  sideOffset?: number;
  collisionPadding?: number;
  className?: string;
}

function menuPlacement(
  side: DropdownMenuSide = "bottom",
  align: DropdownMenuAlign = "center",
): Placement {
  return (align === "center" ? side : `${side} ${align}`) as Placement;
}

export function DropdownMenu({
  trigger,
  children,
  align = "center",
  side = "bottom",
  sideOffset = 4,
  collisionPadding,
  className,
}: DropdownMenuProps) {
  return (
    <MenuTrigger>
      {trigger}
      <Popover
        placement={menuPlacement(side, align)}
        offset={sideOffset}
        containerPadding={collisionPadding}
        className={cn(
          "popover-surface z-50 min-w-44 rounded-xl p-0",
          className,
        )}
      >
        <Menu className="grid max-h-inherit min-w-0 overflow-auto p-1 outline-none">
          {children}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

interface DropdownMenuItemProps {
  className?: string;
  children: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  id?: string;
  textValue?: string;
}

export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem(
    { className, children, onSelect, disabled, id, textValue, ...props },
    ref,
  ) {
    const resolvedTextValue =
      textValue ??
      (typeof children === "string" || typeof children === "number"
        ? String(children)
        : undefined);

    return (
      <MenuItem
        ref={ref}
        id={id}
        textValue={resolvedTextValue}
        isDisabled={disabled}
        onAction={onSelect}
        className={cn(
          "relative flex min-h-8 cursor-default select-none items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-700 outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[focused]:bg-accent-600 data-[focused]:text-white dark:text-neutral-300 dark:data-[focused]:text-white",
          className,
        )}
        {...props}
      >
        {children}
      </MenuItem>
    );
  },
);
