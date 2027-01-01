"use client";

import cn from "classnames";
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup,
} from "react-aria-components";
import { forwardRef, type ComponentProps } from "react";

type ToggleGroupBaseProps = Omit<
  ComponentProps<typeof ToggleButtonGroup>,
  | "selectionMode"
  | "selectedKeys"
  | "defaultSelectedKeys"
  | "onSelectionChange"
  | "isDisabled"
>;

interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  type: "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}

interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
}

type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(
  function ToggleGroup(
    {
      className,
      type,
      value,
      defaultValue,
      onValueChange,
      disabled,
      ...props
    }: ToggleGroupProps,
    ref,
  ) {
    const selectedKeys =
      value === undefined
        ? undefined
        : Array.isArray(value)
          ? value
          : [value];
    const defaultSelectedKeys =
      defaultValue === undefined
        ? undefined
        : Array.isArray(defaultValue)
          ? defaultValue
          : [defaultValue];

    return (
      <ToggleButtonGroup
        ref={ref}
        selectionMode={type}
        selectedKeys={selectedKeys}
        defaultSelectedKeys={defaultSelectedKeys}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys, (key) => String(key));
          if (type === "single") {
            (onValueChange as ((value: string) => void) | undefined)?.(
              selected[0] ?? "",
            );
          } else {
            (onValueChange as ((value: string[]) => void) | undefined)?.(
              selected,
            );
          }
        }}
        isDisabled={disabled}
        className={cn(
          "flex h-9 items-center gap-1 rounded-xl border border-zinc-300 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900",
          className,
        )}
        {...props}
      />
    );
  },
);

type ToggleItemSize = "md" | "icon";
type ToggleItemTone = "default" | "red" | "yellow" | "green" | "sky" | "purple";

const TONE_CLASSES: Record<ToggleItemTone, string> = {
  default:
    "text-zinc-600 data-[selected]:text-zinc-900 dark:text-zinc-400 dark:data-[selected]:text-zinc-50",
  red: "text-red-500 data-[selected]:text-red-400 dark:text-red-400 dark:data-[selected]:text-red-300",
  yellow:
    "text-yellow-500 data-[selected]:text-yellow-400 dark:text-yellow-400 dark:data-[selected]:text-yellow-300",
  green:
    "text-green-500 data-[selected]:text-green-400 dark:text-green-400 dark:data-[selected]:text-green-300",
  sky: "text-sky-500 data-[selected]:text-sky-400 dark:text-sky-400 dark:data-[selected]:text-sky-300",
  purple:
    "text-purple-500 data-[selected]:text-purple-400 dark:text-purple-400 dark:data-[selected]:text-purple-300",
};

interface ToggleItemProps
  extends Omit<ComponentProps<typeof AriaToggleButton>, "id" | "isDisabled"> {
  value: string;
  disabled?: boolean;
  size?: ToggleItemSize;
  tone?: ToggleItemTone;
}

export const ToggleItem = forwardRef<HTMLButtonElement, ToggleItemProps>(
  function ToggleItem(
    {
      className,
      value,
      disabled,
      size = "md",
      tone = "default",
      ...props
    },
    ref,
  ) {
    return (
      <AriaToggleButton
        ref={ref}
        id={value}
        isDisabled={disabled}
        className={cn(
          "flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-xs font-medium transition-colors hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:bg-transparent data-[selected]:bg-zinc-100 data-[selected]:hover:bg-zinc-200/70 dark:hover:bg-zinc-800/60 dark:data-[selected]:bg-zinc-800 dark:data-[selected]:hover:bg-zinc-700",
          size === "icon" ? "w-6.5 px-0" : "px-3",
          TONE_CLASSES[tone],
          className,
        )}
        {...props}
      />
    );
  },
);
