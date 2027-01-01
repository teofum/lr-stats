"use client";

import { COMMON_FILTER_IDS, type PropertyOption } from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { MultiSelectListbox } from "@/components/ui/multi-select-listbox";

interface CameraLensFilterProps {
  filterSetId: string;
  propertyId: "camera" | "lens";
  label: string;
  options: readonly PropertyOption[];
  counts?: Record<string, number> | null;
}

export default function CameraLensFilter({
  filterSetId,
  propertyId,
  label,
  options,
  counts,
}: CameraLensFilterProps) {
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);
  const filterId = COMMON_FILTER_IDS[propertyId];
  const clause = filterSet?.filters.find((entry) => entry.id === filterId);
  const selected =
    clause && Array.isArray(clause.value)
      ? clause.value.map((value) => String(value))
      : [];

  const displayOptions = counts
    ? options
        .map((option) => ({
          ...option,
          count: counts[option.value] ?? 0,
        }))
        .sort(
          (a, b) =>
            b.count - a.count ||
            a.label.localeCompare(b.label, undefined, { numeric: true }),
        )
    : options;

  function handleSelectionChange(nextSelected: string[]) {
    if (nextSelected.length === 0) {
      removeFilter(filterSetId, filterId);
      return;
    }
    upsertFilter(filterSetId, {
      id: filterId,
      property: propertyId,
      operator: "in",
      value: nextSelected,
    });
  }

  return (
    <div className="flex min-w-0 flex-col">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </h3>
      <div className="relative min-h-36 flex-1">
        <MultiSelectListbox
          options={displayOptions}
          selected={selected}
          onSelectionChange={handleSelectionChange}
          aria-label={`${label} filter`}
          className="absolute inset-0"
        />
      </div>
    </div>
  );
}
