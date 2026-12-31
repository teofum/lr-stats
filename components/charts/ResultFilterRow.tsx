"use client";

import { X } from "lucide-react";
import {
  RESULT_FILTER_KINDS,
  type ResultFilter,
  type ResultFilterKind,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import Select from "@/components/ui/Select";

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
        options={KIND_OPTIONS}
        aria-label="Result filter type"
      />

      <input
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
          filter.kind === "topN" ? "Number of categories to keep" : "Minimum results"
        }
        className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      <button
        type="button"
        onClick={() => removeResultFilter(queryId, filter.id)}
        aria-label="Remove result filter"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
