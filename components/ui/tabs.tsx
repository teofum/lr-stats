"use client";

import cn from "classnames";
import {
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
      className={cn(className)}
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
          "inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900",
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
    { className, value, disabled, ...props },
    ref,
  ) {
    return (
      <AriaTab
        ref={ref}
        id={value}
        isDisabled={disabled}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium text-zinc-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 data-[selected]:bg-white data-[selected]:text-zinc-900 data-[selected]:shadow-sm dark:text-zinc-400 dark:data-[selected]:bg-zinc-800 dark:data-[selected]:text-zinc-50",
          className,
        )}
        {...props}
      />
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
        className={cn("focus-visible:outline-none", className)}
        {...props}
      />
    );
  },
);
