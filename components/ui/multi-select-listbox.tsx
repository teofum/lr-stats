"use client";

import cn from "classnames";
import { Check } from "lucide-react";

export interface ListboxOption {
  value: string;
  label: string;
  count?: number;
}

interface MultiSelectListboxProps {
  options: readonly ListboxOption[];
  selected: readonly string[];
  onSelectionChange: (selected: string[]) => void;
  "aria-label": string;
  className?: string;
}

export function MultiSelectListbox({
  options,
  selected,
  onSelectionChange,
  "aria-label": ariaLabel,
  className,
}: MultiSelectListboxProps) {
  const selectedSet = new Set(selected);

  function toggle(value: string) {
    if (selectedSet.has(value)) {
      onSelectionChange(selected.filter((entry) => entry !== value));
    } else {
      onSelectionChange([...selected, value]);
    }
  }

  return (
    <div
      role="listbox"
      aria-multiselectable="true"
      aria-label={ariaLabel}
      className={cn(
        "listbox-surface min-h-36 overflow-y-auto rounded-lg p-1",
        className,
      )}
    >
      {options.length === 0 ? (
        <p className="px-2 py-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          No values
        </p>
      ) : (
        options.map((option) => {
          const isSelected = selectedSet.has(option.value);
          const isZeroUnselected = !isSelected && option.count === 0;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => toggle(option.value)}
              title={option.label}
              className={cn(
                "flex min-h-8 w-full cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs outline-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-500",
                isSelected
                  ? "bg-accent-600 text-white"
                  : "text-neutral-700 hover:bg-neutral-200/70 dark:text-neutral-300 dark:hover:bg-neutral-700/70",
              )}
            >
              <span
                className={cn(
                  "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors",
                  isSelected
                    ? "border-white/70 bg-white/20 text-white"
                    : "border-neutral-400 dark:border-neutral-500",
                )}
              >
                {isSelected && (
                  <Check
                    className="h-2.5 w-2.5"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </span>
              <span
                className={cn(
                  "min-w-0 truncate",
                  isZeroUnselected && "opacity-50",
                )}
              >
                {option.label}
              </span>
              {typeof option.count === "number" && (
                <span
                  className={cn(
                    "ml-auto shrink-0 text-xs tabular-nums",
                    isSelected
                      ? "text-white/80"
                      : "text-neutral-500 dark:text-neutral-400",
                    isZeroUnselected && "opacity-50",
                  )}
                >
                  {option.count.toLocaleString()}
                </span>
              )}
            </button>
          );
        })
      )}
    </div>
  );
}
