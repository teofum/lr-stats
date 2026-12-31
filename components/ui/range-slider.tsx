"use client";

import cn from "classnames";
import {
  Slider as AriaSlider,
  SliderFill,
  SliderThumb,
  SliderTrack,
} from "react-aria-components";
import { forwardRef } from "react";

interface RangeSliderProps {
  value: [number, number];
  defaultValue?: [number, number];
  onValueChange: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
  min: number;
  max: number;
  step?: number;
  thumbLabels?: [string, string];
  className?: string;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
  function RangeSlider(
    {
      value,
      defaultValue,
      onValueChange,
      onValueCommit,
      min,
      max,
      step = 1,
      thumbLabels = ["Minimum", "Maximum"],
      className,
      disabled,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
    },
    ref,
  ) {
    return (
      <AriaSlider
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onChange={(next) => {
          if (Array.isArray(next) && next.length === 2) {
            onValueChange([next[0], next[1]]);
          }
        }}
        onChangeEnd={(next) => {
          if (Array.isArray(next) && next.length === 2) {
            onValueCommit?.([next[0], next[1]]);
          }
        }}
        minValue={min}
        maxValue={max}
        step={step}
        isDisabled={disabled}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn(
          "relative flex h-5 w-full cursor-pointer touch-none select-none items-center",
          className,
        )}
      >
        <SliderTrack className="relative flex h-5 w-full grow items-center">
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <SliderFill className="absolute h-full bg-zinc-900 dark:bg-zinc-100" />
          </div>
          {value.map((_, index) => (
            <SliderThumb
              key={index}
              index={index}
              aria-label={thumbLabels[index]}
              className="absolute top-1/2 block h-4 w-4 cursor-pointer rounded-full border border-zinc-400 bg-white shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-500 dark:bg-zinc-100"
            />
          ))}
        </SliderTrack>
      </AriaSlider>
    );
  },
);
