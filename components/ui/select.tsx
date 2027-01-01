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
          data-variant="secondary"
          isDisabled={triggerDisabled}
          className={cn(
            "button-base flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 pl-3 text-left text-sm font-medium",
            triggerClassName,
          )}
        >
          <SelectValue className="min-w-0 flex-1 truncate text-left data-[placeholder]:font-normal data-[placeholder]:text-neutral-500" />
          <ChevronDown
            className="ms-2 h-4 w-4 shrink-0 text-neutral-500"
            aria-hidden="true"
          />
        </AriaButton>

        <Popover
          placement={popoverPlacement(contentRest.side, contentRest.align)}
          offset={contentRest.sideOffset ?? 4}
          containerPadding={contentRest.collisionPadding}
          className={cn(
            "popover-surface z-50 max-h-72 w-(--trigger-width) overflow-hidden rounded-xl p-0",
            contentClassName,
          )}
        >
          <ListBox
            className={cn(
              "max-h-72 overflow-auto p-1 outline-none",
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
          "group/item relative flex min-h-8 cursor-default select-none items-center rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-700 outline-none transition-colors data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[focused]:bg-accent-600 data-[focused]:text-white dark:text-neutral-300 dark:data-[focused]:text-white",
          className,
        )}
        {...props}
      >
        {({ isSelected }) => (
          <>
            {isSelected && (
              <span className="absolute left-1.5 inline-flex items-center">
                <Check
                  className="h-4 w-4"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            )}
            <span className={cn(isSelected && "pl-4")}>{children}</span>
          </>
        )}
      </ListBoxItem>
    );
  },
);
