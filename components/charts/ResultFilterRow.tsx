"use client";

import { X } from "lucide-react";
import {
  RESULT_FILTER_KINDS,
  type ResultFilter,
  type ResultFilterKind,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectItem } from "@/components/ui/Select";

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
    <div className="grid gap-2 rounded-lg border border-zinc-200 p-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto] sm:items-center dark:border-zinc-800">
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

      <Button
        variant="ghost"
        size="icon"
        onClick={() => removeResultFilter(queryId, filter.id)}
        aria-label="Remove result filter"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
