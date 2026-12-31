"use client";

import cn from "classnames";
import { Slider as SliderPrimitive } from "radix-ui";
import { forwardRef, type ComponentProps } from "react";

interface RangeSliderProps
  extends Omit<
    ComponentProps<typeof SliderPrimitive.Root>,
    "value" | "defaultValue" | "onValueChange" | "min" | "max" | "step"
  > {
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  min: number;
  max: number;
  step?: number;
  thumbLabels?: [string, string];
}

export const RangeSlider = forwardRef<HTMLSpanElement, RangeSliderProps>(
  function RangeSlider(
    {
      value,
      onValueChange,
      min,
      max,
      step = 1,
      thumbLabels = ["Minimum", "Maximum"],
      className,
      ...props
    },
    ref,
  ) {
    return (
      <SliderPrimitive.Root
        ref={ref}
        value={value}
        onValueChange={(next) => {
          if (next.length === 2) {
            onValueChange([next[0], next[1]]);
          }
        }}
        min={min}
        max={max}
        step={step}
        className={cn(
          "relative flex h-5 w-full cursor-pointer touch-none select-none items-center",
          className,
        )}
        {...props}
      >
        <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <SliderPrimitive.Range className="absolute h-full bg-zinc-900 dark:bg-zinc-100" />
        </SliderPrimitive.Track>
        {value.map((_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            aria-label={thumbLabels[index]}
            className="block h-4 w-4 cursor-pointer rounded-full border border-zinc-400 bg-white shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-500 dark:bg-zinc-100"
          />
        ))}
      </SliderPrimitive.Root>
    );
  },
);
