import type { ResultFilter, ResultFilterKind } from "./query-types";

export interface ResultFilterKindOption {
  value: ResultFilterKind;
  label: string;
}

export const RESULT_FILTER_KINDS: readonly ResultFilterKindOption[] = [
  { value: "minResults", label: "At least N results" },
  { value: "topN", label: "Top N categories" },
];

/**
 * Apply post-query category filters in order. Categories are expected to expose
 * a `total` metric value (sum across series/groups for that X category).
 *
 * Kept generic so additional post-query result transforms can be added here
 * later without touching the SQL compiler or chart component.
 */
export function applyResultFilters<T extends { total: number }>(
  categories: T[],
  filters: readonly ResultFilter[],
): T[] {
  let result = categories;

  for (const filter of filters) {
    if (!Number.isFinite(filter.value)) {
      continue;
    }
    if (filter.kind === "minResults") {
      const minimum = Math.max(0, filter.value);
      result = result.filter((category) => category.total >= minimum);
    } else if (filter.kind === "topN") {
      const count = Math.max(0, Math.floor(filter.value));
      result = [...result]
        .sort((a, b) => b.total - a.total)
        .slice(0, count);
    }
  }

  return result;
}

/**
 * Series are kept when they meet every `minResults` threshold in at least one
 * category (i.e. only series below the minimum in all categories are removed).
 * `values` are the series' per-category values across the surviving categories.
 */
export function shouldKeepSeries(
  filters: readonly ResultFilter[],
  values: Iterable<number | null>,
): boolean {
  const numericValues = [...values].filter(
    (value): value is number => value !== null,
  );

  for (const filter of filters) {
    if (!Number.isFinite(filter.value) || filter.kind !== "minResults") {
      continue;
    }
    const minimum = Math.max(0, filter.value);
    if (!numericValues.some((value) => value >= minimum)) {
      return false;
    }
  }

  return true;
}
