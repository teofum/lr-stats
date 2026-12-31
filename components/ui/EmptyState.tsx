import cn from "classnames";
import { forwardRef, type ComponentProps } from "react";

type EmptyStateProps = ComponentProps<"div">;

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-lg border border-dashed border-zinc-300 px-4 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400",
          className,
        )}
        {...props}
      />
    );
  },
);
