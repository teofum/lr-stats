"use client";

import cn from "classnames";
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup,
} from "react-aria-components";
import { forwardRef, type ComponentProps, type CSSProperties, type ReactNode } from "react";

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
        className={cn("flex items-stretch", className)}
        {...props}
      />
    );
  },
);

type ToggleItemSize = "md" | "icon";
type ToggleItemTone = "default" | "red" | "yellow" | "green" | "blue" | "sky" | "purple";

const TONE_CLASSES: Record<ToggleItemTone, string | undefined> = {
  default: undefined,
  red: "text-red-600 dark:text-red-400",
  yellow: "text-yellow-600 dark:text-yellow-400",
  green: "text-green-600 dark:text-green-400",
  blue: "text-blue-600 dark:text-blue-400",
  sky: "text-sky-600 dark:text-sky-400",
  purple: "text-purple-600 dark:text-purple-400",
};

const TONE_COLORS: Record<ToggleItemTone, string | undefined> = {
  default: undefined,
  red: "var(--color-red-500)",
  yellow: "var(--color-yellow-500)",
  green: "var(--color-green-500)",
  blue: "var(--color-blue-500)",
  sky: "var(--color-sky-500)",
  purple: "var(--color-purple-500)",
};

interface ToggleItemProps
  extends Omit<ComponentProps<typeof AriaToggleButton>, "id" | "isDisabled" | "children"> {
  value: string;
  children?: ReactNode;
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
      children,
      style,
      ...props
    },
    ref,
  ) {
    const toneColor = TONE_COLORS[tone];
    const buttonStyle = toneColor
      ? ({
          ...style,
          "--button-color": toneColor,
        } as CSSProperties)
      : style;

    return (
      <AriaToggleButton
        ref={ref}
        id={value}
        isDisabled={disabled}
        style={buttonStyle}
        className={({ isSelected }) =>
          cn(
            "button-base group relative -ml-px inline-flex cursor-pointer select-none items-center justify-center font-medium first:ml-0 first:rounded-l-lg last:rounded-r-lg",
            "data-[selected]:z-10 data-[focus-visible]:z-10",
            size === "icon" ? "h-8 w-8 px-0 text-sm" : "h-8 px-3 text-sm",
            isSelected ? "text-white" : TONE_CLASSES[tone],
            className,
          )
        }
        {...props}
      >
        <span className="inline-flex items-center justify-center gap-1.5 transition-transform duration-200 group-data-[pressed]:scale-90">
          {children}
        </span>
      </AriaToggleButton>
    );
  },
);
