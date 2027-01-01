import cn from "classnames";
import { forwardRef, type ComponentProps } from "react";

export type CardProps = ComponentProps<"div">;

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "panel-surface rounded-xl p-6",
        className,
      )}
      {...props}
    />
  );
});

export function CardTitle({
  className,
  ...props
}: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-100",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-sm text-neutral-500 dark:text-neutral-400",
        className,
      )}
      {...props}
    />
  );
}
