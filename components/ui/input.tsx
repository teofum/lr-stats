import cn from "classnames";
import { forwardRef, type ComponentProps } from "react";

export type InputProps = ComponentProps<"input">;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "field-inset h-8 w-full rounded-lg px-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-500 disabled:cursor-not-allowed disabled:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-400",
          className,
        )}
        {...props}
      />
    );
  },
);
