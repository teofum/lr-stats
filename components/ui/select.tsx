"use client";

import cn from "classnames";
import { Check, ChevronDown } from "lucide-react";
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  type Placement,
} from "react-aria-components";
import {
  forwardRef,
  type ComponentProps,
  type ReactNode,
} from "react";

interface SelectTriggerProps {
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  title?: string;
  disabled?: boolean;
}

interface SelectContentProps {
  className?: string;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  collisionPadding?: number;
}

interface SelectProps {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  placeholder?: string;
  triggerProps?: SelectTriggerProps;
  contentProps?: SelectContentProps;
  viewportClassName?: string;
  children: ReactNode;
}

function popoverPlacement(
  side: NonNullable<SelectContentProps["side"]> = "bottom",
  align: NonNullable<SelectContentProps["align"]> = "start",
): Placement {
  return (align === "center" ? side : `${side} ${align}`) as Placement;
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  function Select(
    {
      value,
      defaultValue,
      onValueChange,
      disabled,
      required,
      name,
      placeholder = "Select…",
      triggerProps,
      contentProps,
      viewportClassName,
      children,
    },
    ref,
  ) {
    const {
      className: triggerClassName,
      disabled: triggerDisabled,
      ...triggerRest
    } = triggerProps ?? {};
    const { className: contentClassName, ...contentRest } = contentProps ?? {};

    return (
      <AriaSelect
        {...(value !== undefined ? { selectedKey: value } : {})}
        defaultSelectedKey={defaultValue ?? undefined}
        onSelectionChange={(key) => {
          if (key != null) {
            onValueChange?.(String(key));
          }
        }}
        isDisabled={disabled}
        isRequired={required}
        name={name}
        placeholder={placeholder}
        aria-label={triggerProps?.["aria-label"]}
        aria-labelledby={triggerProps?.["aria-labelledby"]}
      >
        <AriaButton
          ref={ref}
          {...triggerRest}
          isDisabled={triggerDisabled}
          className={cn(
            "flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-left text-sm text-zinc-900 shadow-sm outline-none transition-colors hover:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600",
            triggerClassName,
          )}
        >
          <SelectValue className="min-w-0 truncate data-[placeholder]:text-zinc-500 dark:data-[placeholder]:text-zinc-500" />
          <ChevronDown
            className="h-4 w-4 shrink-0 text-zinc-500"
            aria-hidden="true"
          />
        </AriaButton>

        <Popover
          placement={popoverPlacement(contentRest.side, contentRest.align)}
          offset={contentRest.sideOffset ?? 4}
          containerPadding={contentRest.collisionPadding}
          className={cn(
            "z-50 max-h-72 min-w-(--trigger-width) overflow-hidden rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
            contentClassName,
          )}
        >
          <ListBox
            className={cn(
              "max-h-72 overflow-y-auto p-1 outline-none",
              viewportClassName,
            )}
          >
            {children}
          </ListBox>
        </Popover>
      </AriaSelect>
    );
  },
);

interface SelectItemProps
  extends Omit<ComponentProps<typeof ListBoxItem>, "id" | "children" | "className"> {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(
  function SelectItem(
    { className, children, value, disabled, ...props },
    ref,
  ) {
    const textValue =
      typeof children === "string" || typeof children === "number"
        ? String(children)
        : undefined;

    return (
      <ListBoxItem
        ref={ref}
        id={value}
        textValue={textValue}
        isDisabled={disabled}
        className={cn(
          "relative flex cursor-pointer select-none items-center rounded-[7px] py-1.5 pl-8 pr-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[focused]:bg-zinc-100 dark:data-[focused]:bg-zinc-800",
          className,
        )}
        {...props}
      >
        {({ isSelected }) => (
          <>
            {isSelected && (
              <span className="absolute left-2 inline-flex items-center">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <span>{children}</span>
          </>
        )}
      </ListBoxItem>
    );
  },
);
