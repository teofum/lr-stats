"use client";

import cn from "classnames";
import {
  SelectionIndicator,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from "react-aria-components";
import { forwardRef, type ComponentProps, type ReactNode } from "react";

interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  className?: string;
  children: ReactNode;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { className, value, defaultValue, onValueChange, ...props },
  ref,
) {
  return (
    <AriaTabs
      ref={ref}
      selectedKey={value}
      defaultSelectedKey={defaultValue}
      onSelectionChange={(key) => {
        if (key != null) {
          onValueChange?.(String(key));
        }
      }}
      className={cn(
        "flex max-w-full flex-col gap-2 text-neutral-700 data-[orientation=vertical]:flex-row dark:text-neutral-300",
        className,
      )}
      {...props}
    />
  );
});

type TabsListProps = ComponentProps<"div">;

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  function TabsList({ className, ...props }, ref) {
    return (
      <AriaTabList
        ref={ref}
        className={cn(
          "flex max-w-full overflow-x-auto border-b border-neutral-300 dark:border-neutral-700",
          className,
        )}
        {...props}
      />
    );
  },
);

interface TabsTriggerProps
  extends Omit<ComponentProps<typeof AriaTab>, "id" | "children"> {
  value: string;
  children?: ReactNode;
  disabled?: boolean;
}

export const TabsTrigger = forwardRef<HTMLDivElement, TabsTriggerProps>(
  function TabsTrigger(
    { className, value, disabled, children, ...props },
    ref,
  ) {
    return (
      <AriaTab
        ref={ref}
        id={value}
        isDisabled={disabled}
        className={cn(
          "relative inline-flex cursor-default items-center gap-1.5 px-2.5 py-2.5 text-sm font-medium text-neutral-600 outline-none transition-colors hover:text-neutral-900 data-[selected]:text-neutral-900 data-[disabled]:text-neutral-400 data-[focus-visible]:rounded-lg data-[focus-visible]:outline-2 data-[focus-visible]:-outline-offset-4 data-[focus-visible]:outline-accent-500 dark:text-neutral-400 dark:hover:text-neutral-100 dark:data-[selected]:text-neutral-100 dark:data-[disabled]:text-neutral-600",
          className,
        )}
        {...props}
      >
        {children}
        <SelectionIndicator className="absolute bottom-0 left-0 h-0.75 w-full rounded bg-accent-500 transition-all duration-200" />
      </AriaTab>
    );
  },
);

interface TabsContentProps
  extends Omit<ComponentProps<typeof AriaTabPanel>, "id"> {
  value: string;
}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  function TabsContent({ className, value, ...props }, ref) {
    return (
      <AriaTabPanel
        ref={ref}
        id={value}
        className={cn(
          "rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-accent-500",
          className,
        )}
        {...props}
      />
    );
  },
);
