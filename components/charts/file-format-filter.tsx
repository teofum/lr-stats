"use client";

import { useState } from "react";
import { COMMON_FILTER_IDS, RAW_FILE_FORMAT_VALUES } from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";

const RAW_VALUES = new Set<string>(RAW_FILE_FORMAT_VALUES);

function getInitialSelection(clause: {
  property: string;
  operator: string;
  value: unknown;
} | undefined): { raw: boolean; other: boolean } {
  if (
    !clause ||
    clause.property !== "fileFormat" ||
    !Array.isArray(clause.value) ||
    clause.value.length === 0 ||
    !clause.value.every((value) => RAW_VALUES.has(String(value)))
  ) {
    return { raw: false, other: false };
  }
  if (clause.operator === "in") {
    return { raw: true, other: false };
  }
  if (clause.operator === "notIn") {
    return { raw: false, other: true };
  }
  return { raw: false, other: false };
}

interface FileFormatFilterProps {
  filterSetId: string;
}

export default function FileFormatFilter({
  filterSetId,
}: FileFormatFilterProps) {
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);
  const clause = filterSet?.filters.find(
    (entry) => entry.id === COMMON_FILTER_IDS.fileFormat,
  );
  const [selected, setSelected] = useState(() => getInitialSelection(clause));

  function applySelection(nextRaw: boolean, nextOther: boolean) {
    setSelected({ raw: nextRaw, other: nextOther });
    if (nextRaw === nextOther) {
      removeFilter(filterSetId, COMMON_FILTER_IDS.fileFormat);
      return;
    }
    upsertFilter(filterSetId, {
      id: COMMON_FILTER_IDS.fileFormat,
      property: "fileFormat",
      operator: nextRaw ? "in" : "notIn",
      value: [...RAW_FILE_FORMAT_VALUES],
    });
  }

  const selectedValues = [
    ...(selected.raw ? ["raw"] : []),
    ...(selected.other ? ["other"] : []),
  ];

  return (
    <ToggleGroup
      type="multiple"
      value={selectedValues}
      onValueChange={(values) => {
        const next = values as string[];
        applySelection(next.includes("raw"), next.includes("other"));
      }}
      aria-label="File format filter"
    >
      <ToggleItem value="raw" aria-label="RAW (includes DNG)">
        RAW
      </ToggleItem>
      <ToggleItem value="other" aria-label="Other (non-raw formats)">
        Other
      </ToggleItem>
    </ToggleGroup>
  );
}
