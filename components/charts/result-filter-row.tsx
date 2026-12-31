"use client";

import { X } from "lucide-react";
import {
  RESULT_FILTER_KINDS,
  type ResultFilter,
  type ResultFilterKind,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { IconButtonWithTooltip } from "@/components/ui/icon-button-with-tooltip";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";

const KIND_OPTIONS = RESULT_FILTER_KINDS.map((option) => ({
  value: option.value,
  label: option.label,
}));

interface ResultFilterRowProps {
  queryId: string;
  filter: ResultFilter;
}

export default function ResultFilterRow({
  queryId,
  filter,
}: ResultFilterRowProps) {
  const updateResultFilter = useQueryStore((state) => state.updateResultFilter);
  const removeResultFilter = useQueryStore((state) => state.removeResultFilter);

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800 sm:flex-row sm:items-center">
      <div className="min-w-0 sm:flex-1">
        <Select
          value={filter.kind}
          onValueChange={(value) =>
            updateResultFilter(queryId, filter.id, {
              kind: value as ResultFilterKind,
            })
          }
          triggerProps={{ "aria-label": "Result filter type" }}
        >
          {KIND_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      </div>

      <div className="sm:w-32 sm:shrink-0">
        <Input
          type="number"
          min={0}
          step="any"
          value={Number.isFinite(filter.value) ? String(filter.value) : ""}
          onChange={(event) =>
            updateResultFilter(queryId, filter.id, {
              value:
                event.target.value === "" ? 0 : Number(event.target.value),
            })
          }
          aria-label={
            filter.kind === "topN"
              ? "Number of categories to keep"
              : "Minimum results"
          }
        />
      </div>

      <IconButtonWithTooltip
        label="Remove result filter"
        onClick={() => removeResultFilter(queryId, filter.id)}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </IconButtonWithTooltip>
    </div>
  );
}
