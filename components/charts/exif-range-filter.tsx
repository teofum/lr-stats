"use client";

import { useState } from "react";
import {
  COMMON_FILTER_IDS,
  STOP_SCALES,
  getStopBounds,
  type ExifRangeKey,
  type NumericRange,
  type StopScale,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { RangeSlider } from "@/components/ui/range-slider";

function getInitialStops(
  clauseValue: unknown,
  scale: StopScale,
  bounds: [number, number],
): [number, number] {
  if (Array.isArray(clauseValue)) {
    const low = Number(clauseValue[0]);
    const high = Number(clauseValue[1]);
    if (Number.isFinite(low) && Number.isFinite(high)) {
      const lowStop = Math.round(scale.toStop(low));
      const highStop = Math.round(scale.toStop(high));
      const clampedLow = Math.max(
        bounds[0],
        Math.min(bounds[1], Math.min(lowStop, highStop)),
      );
      const clampedHigh = Math.max(
        bounds[0],
        Math.min(bounds[1], Math.max(lowStop, highStop)),
      );
      return [clampedLow, clampedHigh];
    }
  }
  return bounds;
}

interface ExifRangeFilterProps {
  filterSetId: string;
  rangeKey: ExifRangeKey;
  range: NumericRange | null;
  onFilterCommit?: () => void;
}

export default function ExifRangeFilter({
  filterSetId,
  rangeKey,
  range,
  onFilterCommit,
}: ExifRangeFilterProps) {
  const scale = STOP_SCALES[rangeKey];
  const bounds = range ? getStopBounds(scale, range) : null;
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);
  const filterId = COMMON_FILTER_IDS[rangeKey];
  const clause = filterSet?.filters.find((entry) => entry.id === filterId);

  const [values, setValues] = useState<[number, number]>(() =>
    bounds ? getInitialStops(clause?.value, scale, bounds) : [0, 0],
  );

  if (!bounds) {
    return null;
  }

  function handleValueChange(nextValues: [number, number]) {
    if (!bounds) {
      return;
    }
    const low = Math.max(
      bounds[0],
      Math.min(bounds[1], Math.min(nextValues[0], nextValues[1])),
    );
    const high = Math.max(
      bounds[0],
      Math.min(bounds[1], Math.max(nextValues[0], nextValues[1])),
    );
    const clamped: [number, number] = [low, high];
    setValues(clamped);

    if (clamped[0] === bounds[0] && clamped[1] === bounds[1]) {
      removeFilter(filterSetId, filterId);
      return;
    }

    upsertFilter(filterSetId, {
      id: filterId,
      property: scale.propertyId,
      operator: "between",
      value: [scale.fromStop(clamped[0]), scale.fromStop(clamped[1])],
    });
  }

  const lowValue = scale.fromStop(values[0]);
  const highValue = scale.fromStop(values[1]);
  const valueLabel = scale.formatRange
    ? scale.formatRange(lowValue, highValue)
    : `${scale.format(lowValue)}–${scale.format(highValue)}`;

  return (
    <div className="min-w-0">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {scale.label}
      </h3>
      <div className="flex h-5 items-center gap-2">
        <RangeSlider
          min={bounds[0]}
          max={bounds[1]}
          step={1}
          value={values}
          onValueChange={handleValueChange}
          onValueCommit={() => onFilterCommit?.()}
          thumbLabels={[`Minimum ${scale.label}`, `Maximum ${scale.label}`]}
          aria-label={`${scale.label} range`}
        />
        <span className="min-w-20 shrink-0 whitespace-nowrap text-right text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
          {valueLabel}
        </span>
      </div>
    </div>
  );
}
