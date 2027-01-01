"use client";

import cn from "classnames";
import { SwitchButton, SwitchField } from "react-aria-components";
import { forwardRef, type ReactNode } from "react";

interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  id?: string;
  className?: string;
  labelClassName?: string;
  children?: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

export const Switch = forwardRef<HTMLDivElement, SwitchProps>(
  function Switch(
    {
      checked,
      defaultChecked,
      onCheckedChange,
      disabled,
      required,
      name,
      value,
      id,
      className,
      labelClassName,
      children,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref,
  ) {
    return (
      <SwitchField
        ref={ref}
        isSelected={checked}
        defaultSelected={defaultChecked}
        onChange={onCheckedChange}
        isDisabled={disabled}
        isRequired={required}
        name={name}
        value={value}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className="inline-flex"
      >
        <SwitchButton
          className={({ isDisabled }) =>
            cn(
              "group relative inline-flex items-center gap-2 text-sm",
              isDisabled ? "cursor-not-allowed" : "cursor-pointer",
              children ? labelClassName : className,
            )
          }
        >
          {({ isSelected, isDisabled }) => (
            <>
              <span
                className={cn(
                  "track indicator relative h-5.5 w-9.5 shrink-0 rounded-full transition-all duration-200",
                  isDisabled && "opacity-60",
                )}
              >
                <span
                  className={cn(
                    "handle block h-full aspect-square rounded-full transition-all duration-200",
                    isSelected
                      ? "translate-x-4 bg-white shadow-sm ring-1 ring-accent-700 dark:bg-neutral-100"
                      : "indicator translate-x-0",
                    isSelected &&
                      isDisabled &&
                      "bg-neutral-200 shadow-none ring-0 dark:bg-neutral-700",
                  )}
                />
              </span>
              {children && <span>{children}</span>}
            </>
          )}
        </SwitchButton>
      </SwitchField>
    );
  },
);
