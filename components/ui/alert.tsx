import cn from "classnames";
import { forwardRef, type ComponentProps } from "react";

interface AlertProps extends ComponentProps<"div"> {
  variant?: "error";
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { className, variant = "error", ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role="alert"
      className={cn(
        "rounded-lg border-2 p-3 text-sm",
        {
          "border-red-500 bg-neutral-50 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200":
            variant === "error",
        },
        className,
      )}
      {...props}
    />
  );
});
