"use client";

import { CalendarDate, parseDate } from "@internationalized/date";
import { useState } from "react";
import {
  COMMON_FILTER_IDS,
  type FilterClause,
  type NumericRange,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { RangeSlider } from "@/components/ui/range-slider";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";

type DateFilterMode = "none" | "year" | "date";

function getInitialMode(clause: FilterClause | undefined): DateFilterMode {
  if (clause?.property === "captureYear") {
    return "year";
  }
  if (clause?.property === "captureDate") {
    return "date";
  }
  return "none";
}

function clampRange(
  values: [number, number],
  bounds: NumericRange | null,
): [number, number] {
  if (!bounds) {
    return values;
  }
  const low = Math.max(bounds.min, Math.min(bounds.max, values[0]));
  const high = Math.max(bounds.min, Math.min(bounds.max, values[1]));
  return [Math.min(low, high), Math.max(low, high)];
}

function getInitialYearValues(
  clause: FilterClause | undefined,
  bounds: NumericRange | null,
): [number, number] {
  if (clause?.property === "captureYear" && Array.isArray(clause.value)) {
    const start = Number(clause.value[0]);
    const end = Number(clause.value[1]);
    if (Number.isFinite(start) && Number.isFinite(end)) {
      return clampRange([start, end], bounds);
    }
  }
  return bounds ? [bounds.min, bounds.max] : [0, 0];
}

type DateRangeValue = { start: CalendarDate; end: CalendarDate };

function toCalendarDate(value: unknown): CalendarDate | null {
  if (typeof value !== "string" || value === "") {
    return null;
  }
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

function getInitialDateRange(
  clause: FilterClause | undefined,
  yearRange: NumericRange | null,
): DateRangeValue | null {
  if (clause?.property === "captureDate" && Array.isArray(clause.value)) {
    const start = toCalendarDate(clause.value[0]);
    const end = toCalendarDate(clause.value[1]);
    if (start && end) {
      return { start, end };
    }
    if ((start || end) && yearRange) {
      return {
        start: start ?? new CalendarDate(yearRange.min, 1, 1),
        end: end ?? new CalendarDate(yearRange.max, 12, 31),
      };
    }
  }
  return null;
}

interface YearDateFilterProps {
  filterSetId: string;
  yearRange: NumericRange | null;
  onFilterCommit?: () => void;
}

export default function YearDateFilter({
  filterSetId,
  yearRange,
  onFilterCommit,
}: YearDateFilterProps) {
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);
  const clause = filterSet?.filters.find(
    (entry) => entry.id === COMMON_FILTER_IDS.date,
  );

  const [mode, setMode] = useState<DateFilterMode>(() =>
    getInitialMode(clause),
  );
  const [yearValues, setYearValues] = useState<[number, number]>(() =>
    getInitialYearValues(clause, yearRange),
  );
  const [dateRange, setDateRange] = useState<DateRangeValue | null>(() =>
    getInitialDateRange(clause, yearRange),
  );

  function setDateFilter(nextRange: DateRangeValue | null) {
    setDateRange(nextRange);
    if (!nextRange) {
      removeFilter(filterSetId, COMMON_FILTER_IDS.date);
      return;
    }
    upsertFilter(filterSetId, {
      id: COMMON_FILTER_IDS.date,
      property: "captureDate",
      operator: "between",
      value: [nextRange.start.toString(), nextRange.end.toString()],
    });
  }

  function setYearFilter(nextValues: [number, number]) {
    const clamped = clampRange(nextValues, yearRange);
    setYearValues(clamped);
    if (!yearRange) {
      return;
    }
    upsertFilter(filterSetId, {
      id: COMMON_FILTER_IDS.date,
      property: "captureYear",
      operator: "between",
      value: [clamped[0], clamped[1]],
    });
  }

  function handleModeChange(nextValue: string) {
    const nextMode = nextValue as DateFilterMode;
    setMode(nextMode);

    if (nextMode === "none") {
      removeFilter(filterSetId, COMMON_FILTER_IDS.date);
      return;
    }

    if (nextMode === "year") {
      if (yearRange) {
        setYearFilter(yearValues);
      }
      return;
    }

    setDateFilter(dateRange);
  }

  return (
    <div className="inline-flex h-8 items-center gap-4">
      <ToggleGroup
        type="single"
        value={mode}
        onValueChange={(value) => {
          if (value) {
            handleModeChange(value);
          }
        }}
        aria-label="Date filter mode"
      >
        <ToggleItem value="none">None</ToggleItem>
        <ToggleItem value="year" disabled={!yearRange}>
          Year
        </ToggleItem>
        <ToggleItem value="date">Date</ToggleItem>
      </ToggleGroup>

      {mode === "year" && yearRange && (
        <div className="flex items-center gap-3">
          <div className="w-36">
            <RangeSlider
              min={yearRange.min}
              max={yearRange.max}
              step={1}
              value={yearValues}
              onValueChange={setYearFilter}
              onValueCommit={() => onFilterCommit?.()}
              thumbLabels={["Start year", "End year"]}
              aria-label="Year range"
            />
          </div>
          <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
            {yearValues[0]}–{yearValues[1]}
          </span>
        </div>
      )}

      {mode === "date" && (
        <DateRangePicker
          value={dateRange}
          onChange={setDateFilter}
          aria-label="Capture date range"
        />
      )}
    </div>
  );
}
