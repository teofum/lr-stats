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

const segmentClassName =
  "rounded px-0.5 tabular-nums outline-none data-[focused]:bg-accent-600 data-[focused]:text-white data-[type=literal]:px-0 data-[type=literal]:text-neutral-500 data-[placeholder]:text-neutral-400 dark:data-[type=literal]:text-neutral-400 dark:data-[placeholder]:text-neutral-500";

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
              <DateSegment segment={segment} className={segmentClassName} />
            )}
          </DateInput>
          <span className="px-1 text-neutral-400" aria-hidden="true">
            –
          </span>
          <DateInput slot="end" className="flex items-center">
            {(segment) => (
              <DateSegment segment={segment} className={segmentClassName} />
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
            <CalendarGrid className="border-separate border-spacing-0.5">
              <CalendarGridHeader>
                {(day) => (
                  <CalendarHeaderCell className="pb-1 text-center text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {day}
                  </CalendarHeaderCell>
                )}
              </CalendarGridHeader>
              <CalendarGridBody>
                {(date) => (
                  <CalendarCell
                    date={date}
                    className={({
                      isSelected,
                      isSelectionStart,
                      isSelectionEnd,
                      isOutsideMonth,
                      isDisabled,
                      isUnavailable,
                      isFocusVisible,
                    }) => {
                      const isEndpoint = isSelectionStart || isSelectionEnd;
                      return cn(
                        "relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sm tabular-nums outline-none transition-colors",
                        isOutsideMonth && "text-neutral-400 dark:text-neutral-600",
                        (isDisabled || isUnavailable) &&
                          "cursor-not-allowed opacity-40",
                        isEndpoint
                          ? "bg-accent-600 font-semibold text-white hover:bg-accent-700"
                          : isSelected
                            ? "bg-accent-50 text-accent-900 hover:bg-accent-100 dark:bg-accent-950 dark:text-accent-200 dark:hover:bg-accent-900"
                            : !isDisabled &&
                                !isUnavailable &&
                                "hover:bg-neutral-200 dark:hover:bg-neutral-700",
                        isFocusVisible &&
                          "ring-2 ring-accent-500 ring-offset-2 ring-offset-neutral-50 dark:ring-offset-neutral-800",
                      );
                    }}
                  />
                )}
              </CalendarGridBody>
            </CalendarGrid>
          </RangeCalendar>
        </Dialog>
      </Popover>
    </AriaDateRangePicker>
  );
}
