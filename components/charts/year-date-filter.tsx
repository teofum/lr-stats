"use client";

import { useState } from "react";
import {
  COMMON_FILTER_IDS,
  type FilterClause,
  type NumericRange,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { Input } from "@/components/ui/input";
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

function getInitialDateValues(
  clause: FilterClause | undefined,
): [string, string] {
  if (clause?.property === "captureDate" && Array.isArray(clause.value)) {
    return [
      clause.value[0] === null || clause.value[0] === undefined
        ? ""
        : String(clause.value[0]),
      clause.value[1] === null || clause.value[1] === undefined
        ? ""
        : String(clause.value[1]),
    ];
  }
  return ["", ""];
}

interface YearDateFilterProps {
  filterSetId: string;
  yearRange: NumericRange | null;
}

export default function YearDateFilter({
  filterSetId,
  yearRange,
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
  const [[dateFrom, dateTo], setDateValues] = useState<[string, string]>(() =>
    getInitialDateValues(clause),
  );

  function setDateFilter(nextFrom: string, nextTo: string) {
    setDateValues([nextFrom, nextTo]);
    if (nextFrom === "" && nextTo === "") {
      removeFilter(filterSetId, COMMON_FILTER_IDS.date);
      return;
    }
    upsertFilter(filterSetId, {
      id: COMMON_FILTER_IDS.date,
      property: "captureDate",
      operator: "between",
      value: [nextFrom === "" ? null : nextFrom, nextTo === "" ? null : nextTo],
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

    if (dateFrom === "" && dateTo === "") {
      removeFilter(filterSetId, COMMON_FILTER_IDS.date);
    } else {
      upsertFilter(filterSetId, {
        id: COMMON_FILTER_IDS.date,
        property: "captureDate",
        operator: "between",
        value: [
          dateFrom === "" ? null : dateFrom,
          dateTo === "" ? null : dateTo,
        ],
      });
    }
  }

  return (
    <div className="inline-flex h-9 items-center gap-2">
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
        <>
          <div className="w-36">
            <RangeSlider
              min={yearRange.min}
              max={yearRange.max}
              step={1}
              value={yearValues}
              onValueChange={setYearFilter}
              thumbLabels={["Start year", "End year"]}
              aria-label="Year range"
            />
          </div>
          <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {yearValues[0]}–{yearValues[1]}
          </span>
        </>
      )}

      {mode === "date" && (
        <div className="flex items-center gap-1.5">
          <div className="w-[8.5rem]">
            <Input
              type="date"
              value={dateFrom}
              onChange={(event) =>
                setDateFilter(event.target.value, dateTo)
              }
              aria-label="Start date"
            />
          </div>
          <span className="text-xs text-zinc-400" aria-hidden="true">
            –
          </span>
          <div className="w-[8.5rem]">
            <Input
              type="date"
              value={dateTo}
              onChange={(event) =>
                setDateFilter(dateFrom, event.target.value)
              }
              aria-label="End date"
            />
          </div>
        </div>
      )}
    </div>
  );
}
