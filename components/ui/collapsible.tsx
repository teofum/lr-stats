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
                "min-w-0 flex-1 cursor-pointer rounded-xl outline-none transition-colors hover:text-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:text-zinc-200",
              )}
            >
              <ChevronDown
                className="h-3.5 w-3.5 shrink-0 transition-transform group-data-[expanded]/collapsible:rotate-180"
                aria-hidden="true"
              />
              <span>{title}</span>
              <span
                className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"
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
