"use client";

import cn from "classnames";
import { ChevronDown } from "lucide-react";
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
} from "react-aria-components";
import type { ReactNode } from "react";
import { sectionHeadingClassName } from "./section-heading";

interface CollapsibleProps {
  title: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  contentClassName?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}

export function Collapsible({
  title,
  children,
  action,
  className,
  contentClassName,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
}: CollapsibleProps) {
  return (
    <Disclosure
      isExpanded={open}
      defaultExpanded={defaultOpen}
      onExpandedChange={onOpenChange}
      isDisabled={disabled}
      className={cn("group/collapsible", className)}
    >
      {({ isExpanded }) => (
        <>
          <div className="flex items-center gap-2">
            <AriaButton
              slot="trigger"
              className={cn(
                sectionHeadingClassName,
                "focus-ring min-w-0 flex-1 cursor-pointer rounded-lg outline-none transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:text-neutral-400 dark:hover:text-neutral-100 dark:disabled:text-neutral-500",
              )}
            >
              <ChevronDown
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-data-[expanded]/collapsible:rotate-180"
                aria-hidden="true"
              />
              <span>{title}</span>
              <span
                className="h-px flex-1 bg-neutral-200 dark:bg-neutral-700"
                aria-hidden="true"
              />
            </AriaButton>
            {action}
          </div>
          {isExpanded && (
            <DisclosurePanel
              className={cn("overflow-hidden", contentClassName)}
            >
              <div className="pt-3">{children}</div>
            </DisclosurePanel>
          )}
        </>
      )}
    </Disclosure>
  );
}
