"use client";

import cn from "classnames";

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
        "listbox-surface min-h-36 overflow-y-auto rounded-xl p-1",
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
                "group flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-1.5 py-1 text-left text-xs outline-none transition-colors hover:bg-neutral-200/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-500 dark:hover:bg-neutral-700/60",
                isSelected
                  ? "text-neutral-950 dark:text-neutral-50"
                  : "text-neutral-600 dark:text-neutral-400",
              )}
            >
              <span
                data-selected={isSelected || undefined}
                className="indicator flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md transition-all duration-200 group-active:scale-90"
              >
                <svg viewBox="0 0 18 18" aria-hidden="true" className="checkbox-check">
                  <polyline points="2 9 7 14 16 4" />
                </svg>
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
                    "ml-auto shrink-0 text-xs tabular-nums text-neutral-500 dark:text-neutral-400",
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
