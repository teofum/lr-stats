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
  "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-zinc-500 outline-none transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";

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
      className="inline-flex"
    >
      <Group className="flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-zinc-300 bg-white px-2.5 text-sm text-zinc-900 shadow-sm outline-none transition-colors hover:border-zinc-400 focus-within:ring-2 focus-within:ring-zinc-400 data-[invalid]:border-red-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600">
        <DateInput slot="start" className="flex items-center">
          {(segment) => (
            <DateSegment
              segment={segment}
              className="rounded px-0.5 tabular-nums outline-none data-[focused]:bg-zinc-900 data-[focused]:text-zinc-50 data-[type=literal]:px-0 data-[type=literal]:text-zinc-400 data-[placeholder]:text-zinc-400 dark:data-[focused]:bg-zinc-100 dark:data-[focused]:text-zinc-900 dark:data-[type=literal]:text-zinc-500 dark:data-[placeholder]:text-zinc-500"
            />
          )}
        </DateInput>
        <span className="px-0.5 text-zinc-400" aria-hidden="true">
          –
        </span>
        <DateInput slot="end" className="flex items-center">
          {(segment) => (
            <DateSegment
              segment={segment}
              className="rounded px-0.5 tabular-nums outline-none data-[focused]:bg-zinc-900 data-[focused]:text-zinc-50 data-[type=literal]:px-0 data-[type=literal]:text-zinc-400 data-[placeholder]:text-zinc-400 dark:data-[focused]:bg-zinc-100 dark:data-[focused]:text-zinc-900 dark:data-[type=literal]:text-zinc-500 dark:data-[placeholder]:text-zinc-500"
            />
          )}
        </DateInput>
        {value && (
          <AriaButton
            type="button"
            aria-label="Clear date range"
            onPress={() => onChange(null)}
            className={navButtonClassName}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </AriaButton>
        )}
        <AriaButton
          type="button"
          aria-label="Open calendar"
          className={`${navButtonClassName} ml-0.5`}
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
        </AriaButton>
      </Group>

      <Popover className="z-50 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg outline-none dark:border-zinc-700 dark:bg-zinc-900">
        <Dialog className="outline-none">
          <RangeCalendar className="text-zinc-900 dark:text-zinc-100">
            <header className="flex items-center justify-between gap-2 pb-2">
              <AriaButton
                slot="previous"
                className={navButtonClassName}
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </AriaButton>
              <Heading className="text-sm font-semibold" />
              <AriaButton
                slot="next"
                className={navButtonClassName}
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </AriaButton>
            </header>
            <CalendarGrid className="border-separate border-spacing-0.5">
              <CalendarGridHeader>
                {(day) => (
                  <CalendarHeaderCell className="pb-1 text-center text-xs font-medium text-zinc-500 dark:text-zinc-400">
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
                    }) =>
                      cn(
                        "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sm tabular-nums outline-none transition-colors",
                        isOutsideMonth && "text-zinc-400 dark:text-zinc-600",
                        (isDisabled || isUnavailable) &&
                          "cursor-not-allowed opacity-40",
                        !isDisabled &&
                          !isUnavailable &&
                          !isSelected &&
                          "hover:bg-zinc-100 dark:hover:bg-zinc-800",
                        isSelected &&
                          "bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200",
                        (isSelectionStart || isSelectionEnd) && "font-semibold",
                        isFocusVisible && "ring-2 ring-zinc-400",
                      )
                    }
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
