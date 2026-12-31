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
        "rounded-xl border p-4 text-sm",
        {
          "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200":
            variant === "error",
        },
        className,
      )}
      {...props}
    />
  );
});
