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
          <div className="track-inset relative h-2 w-full overflow-hidden rounded-full">
            <SliderFill className="slider-fill absolute h-full" />
          </div>
          {value.map((_, index) => (
            <SliderThumb
              key={index}
              index={index}
              data-indicator="accent"
              aria-label={thumbLabels[index]}
              className="indicator absolute top-1/2 block h-5 w-5 cursor-pointer rounded-full"
            />
          ))}
        </SliderTrack>
      </AriaSlider>
    );
  },
);
