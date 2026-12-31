import cn from "classnames";
import type { ComponentProps } from "react";

export const sectionHeadingClassName =
  "flex w-full items-center gap-2 py-1.5 text-left text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400";

interface SectionHeadingProps extends ComponentProps<"div"> {
  children: ComponentProps<"span">["children"];
}

export function SectionHeading({
  children,
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div className={cn(sectionHeadingClassName, className)} {...props}>
      <span>{children}</span>
      <span
        className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"
        aria-hidden="true"
      />
    </div>
  );
}
