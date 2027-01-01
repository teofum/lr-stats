"use client";

import cn from "classnames";
import { ChevronDown, ChevronUp } from "lucide-react";
import { forwardRef } from "react";
import { Input, type InputProps } from "./input";

export interface NumberInputProps
  extends Omit<
    InputProps,
    "type" | "value" | "onChange" | "defaultValue" | "min" | "max" | "step"
  > {
  value: string | number;
  onValueChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  containerClassName?: string;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  function NumberInput(
    {
      value,
      onValueChange,
      containerClassName,
      className,
      disabled,
      min,
      max,
      step,
      ...props
    },
    ref,
  ) {
    const stepValue =
      typeof step === "number" && Number.isFinite(step) && step > 0 ? step : 1;
    const numericValue =
      typeof value === "number"
        ? value
        : value.trim() === ""
          ? null
          : Number(value);
    const hasNumericValue =
      numericValue !== null && Number.isFinite(numericValue);
    const atMin =
      hasNumericValue && typeof min === "number" && numericValue <= min;
    const atMax =
      hasNumericValue && typeof max === "number" && numericValue >= max;

    function stepBy(direction: 1 | -1) {
      if (disabled) {
        return;
      }
      const base =
        numericValue !== null && Number.isFinite(numericValue)
          ? numericValue
          : (min ?? 0);
      let next = base + direction * stepValue;
      if (typeof min === "number") {
        next = Math.max(min, next);
      }
      if (typeof max === "number") {
        next = Math.min(max, next);
      }
      onValueChange(String(next));
    }

    return (
      <div className={cn("relative", containerClassName)}>
        <Input
          ref={ref}
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(event) => onValueChange(event.target.value)}
          className={cn(
            "appearance-none pr-8 [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            className,
          )}
          {...props}
        />
        <div className="absolute inset-y-1 right-1 flex w-6 flex-col overflow-hidden rounded-md">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Increase value"
            disabled={disabled || atMax}
            onClick={() => stepBy(1)}
            className="flex flex-1 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
          >
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Decrease value"
            disabled={disabled || atMin}
            onClick={() => stepBy(-1)}
            className="flex flex-1 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
          >
            <ChevronDown className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  },
);
