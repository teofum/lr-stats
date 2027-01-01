"use client";

import cn from "classnames";
import { ChevronRight } from "lucide-react";
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
} from "react-aria-components";
import type { ReactNode } from "react";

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
              className="focus-ring flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-neutral-700 outline-none transition-[background-color,color,scale] duration-200 hover:bg-neutral-200 data-[pressed]:scale-95 disabled:cursor-not-allowed disabled:text-neutral-400 dark:text-neutral-200 dark:hover:bg-neutral-700 dark:disabled:text-neutral-500"
            >
              <ChevronRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[expanded]/collapsible:rotate-90"
                aria-hidden="true"
              />
              <span>{title}</span>
            </AriaButton>
            {action}
          </div>
          {isExpanded && (
            <DisclosurePanel
              className={cn("overflow-hidden", contentClassName)}
            >
              <div className="px-3 pb-2 pt-1">{children}</div>
            </DisclosurePanel>
          )}
        </>
      )}
    </Disclosure>
  );
}
