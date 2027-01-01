"use client";

import { CalendarDate } from "@internationalized/date";
import cn from "classnames";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  Button as AriaButton,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DateRangePicker as AriaDateRangePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  Popover,
  RangeCalendar,
} from "react-aria-components";

interface DateRangePickerProps {
  value: { start: CalendarDate; end: CalendarDate } | null;
  onChange: (value: { start: CalendarDate; end: CalendarDate } | null) => void;
  "aria-label": string;
}

const navButtonClassName =
  "button-base inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full p-0";

const segmentBaseClassName =
  "rounded px-0.5 tabular-nums outline-none data-[focused]:bg-accent-600 data-[type=literal]:px-0";

export function DateRangePicker({
  value,
  onChange,
  "aria-label": ariaLabel,
}: DateRangePickerProps) {
  return (
    <AriaDateRangePicker
      value={value}
      onChange={(next) => {
        if (!next) {
          onChange(null);
          return;
        }
        onChange({
          start: next.start as CalendarDate,
          end: next.end as CalendarDate,
        });
      }}
      aria-label={ariaLabel}
      className="inline-flex max-w-full"
    >
      <Group className="field-inset flex h-8 min-w-55 max-w-full cursor-text items-center gap-1 overflow-clip rounded-lg pl-3 pr-1 text-sm whitespace-nowrap text-neutral-900 dark:text-neutral-100">
        <div className="flex flex-1 items-center overflow-x-auto">
          <DateInput slot="start" className="flex items-center">
            {(segment) => (
              <DateSegment
                segment={segment}
                className={({ isFocused, isPlaceholder, type }) =>
                  cn(
                    segmentBaseClassName,
                    isFocused
                      ? "text-white"
                      : type === "literal"
                        ? "text-neutral-500 dark:text-neutral-400"
                        : isPlaceholder
                          ? "text-neutral-400 dark:text-neutral-500"
                          : undefined,
                  )
                }
              />
            )}
          </DateInput>
          <span className="px-1 text-neutral-400" aria-hidden="true">
            –
          </span>
          <DateInput slot="end" className="flex items-center">
            {(segment) => (
              <DateSegment
                segment={segment}
                className={({ isFocused, isPlaceholder, type }) =>
                  cn(
                    segmentBaseClassName,
                    isFocused
                      ? "text-white"
                      : type === "literal"
                        ? "text-neutral-500 dark:text-neutral-400"
                        : isPlaceholder
                          ? "text-neutral-400 dark:text-neutral-500"
                          : undefined,
                  )
                }
              />
            )}
          </DateInput>
        </div>
        {value && (
          <AriaButton
            type="button"
            aria-label="Clear date range"
            data-variant="quiet"
            onPress={() => onChange(null)}
            className="button-base inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md p-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </AriaButton>
        )}
        <AriaButton
          type="button"
          aria-label="Open calendar"
          className="field-button ml-0.5"
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
        </AriaButton>
      </Group>

      <Popover className="popover-surface z-50 rounded-xl p-3 outline-none">
        <Dialog className="outline-none">
          <RangeCalendar className="text-neutral-700 dark:text-neutral-300">
            <header className="mx-1 mb-4 flex min-h-8 items-center justify-between gap-2">
              <AriaButton
                slot="previous"
                data-variant="quiet"
                className={navButtonClassName}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </AriaButton>
              <Heading className="flex-1 text-center text-base font-semibold text-neutral-900 dark:text-neutral-100" />
              <AriaButton
                slot="next"
                data-variant="quiet"
                className={navButtonClassName}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </AriaButton>
            </header>
            <CalendarGrid className="w-63 table-fixed border-separate border-spacing-0">
              <CalendarGridHeader>
                {(day) => (
                  <CalendarHeaderCell className="pb-1 text-center text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {day}
                  </CalendarHeaderCell>
                )}
              </CalendarGridHeader>
              <CalendarGridBody>
                {(date) => (
                  <CalendarCell date={date} className="range-calendar-cell">
                    {({
                      defaultChildren,
                      isHovered,
                      isPressed,
                      isSelectionStart,
                      isSelectionEnd,
                      isDisabled,
                      isUnavailable,
                    }) => (
                      <span
                        className="button-base"
                        data-variant="quiet"
                        data-hovered={isHovered || undefined}
                        data-pressed={isPressed || undefined}
                        data-selected={
                          isSelectionStart || isSelectionEnd || undefined
                        }
                        data-disabled={
                          isDisabled || isUnavailable || undefined
                        }
                      >
                        {defaultChildren}
                      </span>
                    )}
                  </CalendarCell>
                )}
              </CalendarGridBody>
            </CalendarGrid>
          </RangeCalendar>
        </Dialog>
      </Popover>
    </AriaDateRangePicker>
  );
}
