"use client";

import cn from "classnames";
import {
  SwitchButton,
  SwitchField,
} from "react-aria-components";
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

const TRACK_CLASSES =
  "relative flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-300";

const THUMB_CLASSES =
  "block h-4 w-4 translate-x-0.5 rounded-full shadow-sm transition-transform duration-300";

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
          className={({ isSelected, isHovered, isDisabled }) =>
            cn(
              "group inline-flex items-center",
              children ? cn("gap-2", labelClassName) : cn(TRACK_CLASSES, className),
              isDisabled ? "cursor-not-allowed" : "cursor-pointer",
              !children &&
                cn(
                  isSelected
                    ? "bg-zinc-900 dark:bg-zinc-100"
                    : cn(
                        "bg-zinc-300 dark:bg-zinc-700",
                        isHovered &&
                          !isDisabled &&
                          "bg-zinc-400 dark:bg-zinc-600",
                      ),
                  isDisabled && "opacity-50",
                ),
            )
          }
        >
          {({ isSelected, isHovered, isDisabled }) =>
            children ? (
              <>
                <span
                  className={cn(
                    TRACK_CLASSES,
                    isDisabled ? "cursor-not-allowed" : "cursor-pointer",
                    isSelected
                      ? "bg-zinc-900 dark:bg-zinc-100"
                      : cn(
                          "bg-zinc-300 dark:bg-zinc-700",
                          isHovered &&
                            !isDisabled &&
                            "bg-zinc-400 dark:bg-zinc-600",
                        ),
                    isDisabled && "opacity-50",
                    className,
                  )}
                >
                  <span
                    className={cn(
                      THUMB_CLASSES,
                      "bg-white dark:bg-zinc-950",
                      isSelected && "translate-x-4.5 dark:bg-zinc-900",
                    )}
                  />
                </span>
                <span>{children}</span>
              </>
            ) : (
              <span
                className={cn(
                  THUMB_CLASSES,
                  "bg-white dark:bg-zinc-950",
                  isSelected && "translate-x-4.5 dark:bg-zinc-900",
                )}
              />
            )
          }
        </SwitchButton>
      </SwitchField>
    );
  },
);
