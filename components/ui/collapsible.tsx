"use client";

import cn from "classnames";
import { ChevronDown } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { sectionHeadingClassName } from "./section-heading";

interface CollapsibleProps
  extends Omit<ComponentProps<typeof CollapsiblePrimitive.Root>, "title"> {
  title: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  contentClassName?: string;
}

export function Collapsible({
  title,
  children,
  action,
  className,
  contentClassName,
  ...props
}: CollapsibleProps) {
  return (
    <CollapsiblePrimitive.Root
      className={cn("group/collapsible", className)}
      {...props}
    >
      <div className="flex items-center gap-2">
        <CollapsiblePrimitive.Trigger
          className={cn(
            sectionHeadingClassName,
            "min-w-0 flex-1 cursor-pointer rounded-xl outline-none transition-colors hover:text-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:text-zinc-200",
          )}
        >
          <ChevronDown
            className="h-3.5 w-3.5 shrink-0 transition-transform group-data-[state=open]/collapsible:rotate-180"
            aria-hidden="true"
          />
          <span>{title}</span>
          <span
            className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"
            aria-hidden="true"
          />
        </CollapsiblePrimitive.Trigger>
        {action}
      </div>
      <CollapsiblePrimitive.Content
        className={cn("overflow-hidden", contentClassName)}
      >
        <div className="pt-3">{children}</div>
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  );
}
