"use client";

import cn from "classnames";
import { Star } from "lucide-react";
import { useState } from "react";
import {
  COMMON_FILTER_IDS,
  type FilterClause,
  type FilterOperator,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";

const OPERATOR_CYCLE = ["gte", "eq", "lte"] as const;
type RatingOperator = (typeof OPERATOR_CYCLE)[number];

const OPERATOR_SYMBOLS: Record<RatingOperator, string> = {
  gte: "≥",
  eq: "=",
  lte: "≤",
};

const OPERATOR_LABELS: Record<RatingOperator, string> = {
  gte: "at least",
  eq: "equal to",
  lte: "at most",
};

function parseOperator(operator: FilterOperator): RatingOperator {
  return (OPERATOR_CYCLE as readonly string[]).includes(operator)
    ? (operator as RatingOperator)
    : "gte";
}

interface StarRatingFilterProps {
  filterSetId: string;
}

export default function StarRatingFilter({
  filterSetId,
}: StarRatingFilterProps) {
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const updateFilter = useQueryStore((state) => state.updateFilter);
  const [localOperator, setLocalOperator] = useState<RatingOperator>("gte");

  const filter = filterSet?.filters.find(
    (entry) => entry.id === COMMON_FILTER_IDS.rating,
  );
  const operator = filter ? parseOperator(filter.operator) : localOperator;
  const rating = filter ? Math.max(0, Math.min(5, Number(filter.value) || 0)) : 0;

  function cycleOperator() {
    const nextOperator =
      OPERATOR_CYCLE[
        (OPERATOR_CYCLE.indexOf(operator) + 1) % OPERATOR_CYCLE.length
      ];
    setLocalOperator(nextOperator);
    if (filter) {
      updateFilter(filterSetId, filter.id, { operator: nextOperator });
    }
  }

  function selectRating(star: number) {
    const nextRating = star === rating ? 0 : star;
    const nextFilter: FilterClause = {
      id: COMMON_FILTER_IDS.rating,
      property: "rating",
      operator,
      value: String(nextRating),
    };
    upsertFilter(filterSetId, nextFilter);
  }

  return (
    <div
      className="inline-flex h-9 items-center rounded-[11px] border border-zinc-300 bg-white px-1 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
      role="group"
      aria-label="Star rating filter"
    >
      <button
        type="button"
        onClick={cycleOperator}
        aria-label={`Rating filter operator: ${OPERATOR_LABELS[operator]}. Click to change.`}
        title={`Rating ${OPERATOR_LABELS[operator]}`}
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-sm font-semibold text-zinc-600 outline-none transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        {OPERATOR_SYMBOLS[operator]}
      </button>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => selectRating(star)}
          aria-label={`${OPERATOR_LABELS[operator]} ${star} star${star === 1 ? "" : "s"}`}
          aria-pressed={star <= rating}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md outline-none transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:bg-zinc-800"
        >
          <Star
            className={cn(
              "h-4 w-4",
              star <= rating ? "fill-amber-400 text-amber-500" : "text-zinc-400",
            )}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}
