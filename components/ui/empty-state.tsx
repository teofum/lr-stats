import cn from "classnames";
import { forwardRef, type ComponentProps } from "react";

type EmptyStateProps = ComponentProps<"div">;

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg border border-dashed border-neutral-300 px-4 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400",
          className,
        )}
        {...props}
      />
    );
  },
);
