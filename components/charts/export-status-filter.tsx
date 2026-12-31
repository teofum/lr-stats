"use client";

import { Save, SaveOff } from "lucide-react";
import { useState } from "react";
import { COMMON_FILTER_IDS } from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";
import { Tooltip } from "@/components/ui/tooltip";

const EXPORT_OPTIONS = [
  { value: "exported", label: "Exported", icon: Save },
  { value: "notExported", label: "Not exported", icon: SaveOff },
] as const;

interface ExportStatusFilterProps {
  filterSetId: string;
}

export default function ExportStatusFilter({
  filterSetId,
}: ExportStatusFilterProps) {
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);
  const clause = filterSet?.filters.find(
    (entry) => entry.id === COMMON_FILTER_IDS.exportStatus,
  );

  const [exported, setExported] = useState(
    () => clause?.property === "exported" && String(clause.value) === "true",
  );
  const [notExported, setNotExported] = useState(
    () => clause?.property === "exported" && String(clause.value) === "false",
  );

  function applySelection(nextExported: boolean, nextNotExported: boolean) {
    setExported(nextExported);
    setNotExported(nextNotExported);
    if (nextExported === nextNotExported) {
      removeFilter(filterSetId, COMMON_FILTER_IDS.exportStatus);
      return;
    }
    upsertFilter(filterSetId, {
      id: COMMON_FILTER_IDS.exportStatus,
      property: "exported",
      operator: "eq",
      value: nextExported ? "true" : "false",
    });
  }

  const selectedValues = [
    ...(exported ? ["exported"] : []),
    ...(notExported ? ["notExported"] : []),
  ];

  function handleValueChange(values: string[]) {
    applySelection(
      values.includes("exported"),
      values.includes("notExported"),
    );
  }

  return (
    <ToggleGroup
      type="multiple"
      value={selectedValues}
      onValueChange={(values) => handleValueChange(values as string[])}
      aria-label="Export status filter"
    >
      {EXPORT_OPTIONS.map((option) => {
        const Icon = option.icon;
        return (
          <Tooltip key={option.value} content={option.label}>
            <span className="inline-flex self-stretch">
              <ToggleItem
                value={option.value}
                size="icon"
                aria-label={option.label}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </ToggleItem>
            </span>
          </Tooltip>
        );
      })}
    </ToggleGroup>
  );
}
