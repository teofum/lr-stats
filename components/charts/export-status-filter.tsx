"use client";

import { FileCheck2, FileX2 } from "lucide-react";
import { useState } from "react";
import { COMMON_FILTER_IDS } from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { ToggleIconButtonWithTooltip } from "@/components/ui/icon-button-with-tooltip";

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

  return (
    <div
      className="inline-flex h-9 items-center gap-1.5"
      role="group"
      aria-label="Export status filter"
    >
      <ToggleIconButtonWithTooltip
        label="Exported"
        pressed={exported}
        onPressedChange={(pressed) =>
          applySelection(pressed, notExported)
        }
      >
        <FileCheck2 className="h-4 w-4" aria-hidden="true" />
      </ToggleIconButtonWithTooltip>
      <ToggleIconButtonWithTooltip
        label="Not exported"
        pressed={notExported}
        onPressedChange={(pressed) =>
          applySelection(exported, pressed)
        }
      >
        <FileX2 className="h-4 w-4" aria-hidden="true" />
      </ToggleIconButtonWithTooltip>
    </div>
  );
}
