import { COMMON_FILTER_IDS } from "./common-filters";
import type { NumericRange } from "./facets";
import {
  formatPropertyValue,
  getProperty,
  type PropertyOption,
} from "./properties";
import type { FilterClause, FilterSet } from "./query-types";
import { STOP_SCALES, type ExifRangeKey } from "./stop-scales";

const EXIF_RANGE_ORDER: readonly ExifRangeKey[] = [
  "focalLength",
  "aperture",
  "shutterSpeed",
  "iso",
];

export interface FilterSummaryContext {
  cameraOptions?: readonly PropertyOption[];
  lensOptions?: readonly PropertyOption[];
  ranges?: Partial<Record<ExifRangeKey, NumericRange | null>>;
}

function findClause(
  filters: readonly FilterClause[],
  id: string,
  property?: string,
): FilterClause | undefined {
  return (
    filters.find((filter) => filter.id === id) ??
    (property
      ? filters.find(
          (filter) =>
            filter.property === property && filter.id.startsWith("common-"),
        )
      : undefined)
  );
}

function clauseScalars(clause: FilterClause): string[] {
  if (clause.value === null || clause.value === undefined) {
    return [];
  }
  if (Array.isArray(clause.value)) {
    return clause.value
      .filter((value) => value !== null && value !== undefined && value !== "")
      .map((value) => String(value));
  }
  return [String(clause.value)];
}

function summarizeSelection(
  clause: FilterClause | undefined,
  propertyId: "camera" | "lens",
  options: readonly PropertyOption[],
): string | null {
  if (!clause) {
    return null;
  }
  const selected = clauseScalars(clause);
  if (selected.length === 0) {
    return null;
  }
  if (options.length > 0) {
    const selectedSet = new Set(selected);
    const allSelected = options.every((option) =>
      selectedSet.has(option.value),
    );
    if (allSelected) {
      return null;
    }
  }
  if (selected.length === 1) {
    return formatPropertyValue(getProperty(propertyId), selected[0]);
  }
  return `${selected.length} ${propertyId === "camera" ? "cameras" : "lenses"}`;
}

function summarizeRating(clause: FilterClause | undefined): string | null {
  if (!clause) {
    return null;
  }
  const rawValue = Array.isArray(clause.value)
    ? clause.value[0]
    : clause.value;
  const rating = Number(rawValue);
  if (!Number.isFinite(rating)) {
    return null;
  }
  if (
    (clause.operator === "gte" && rating <= 0) ||
    (clause.operator === "lte" && rating >= 5)
  ) {
    return null;
  }
  const suffix =
    clause.operator === "gte"
      ? " or more"
      : clause.operator === "lte"
        ? " or less"
        : "";
  const count = Math.max(0, Math.round(rating));
  return `${count} star${count === 1 ? "" : "s"}${suffix}`;
}

function summarizeExportStatus(clause: FilterClause | undefined): string | null {
  if (!clause) {
    return null;
  }
  let exported = false;
  let notExported = false;
  for (const value of clauseScalars(clause)) {
    if (value === "true" || value === "1") {
      exported = true;
    } else if (value === "false" || value === "0") {
      notExported = true;
    }
  }
  if (clause.operator === "neq" || clause.operator === "notIn") {
    [exported, notExported] = [notExported, exported];
  }
  if (exported === notExported) {
    return null;
  }
  return exported ? "exported" : "not exported";
}

function summarizeDateRange(clause: FilterClause | undefined): string | null {
  if (
    !clause ||
    clause.operator !== "between" ||
    !Array.isArray(clause.value)
  ) {
    return null;
  }
  const [rawStart, rawEnd] = clause.value;
  const start =
    rawStart === null || rawStart === undefined || rawStart === ""
      ? null
      : String(rawStart);
  const end =
    rawEnd === null || rawEnd === undefined || rawEnd === ""
      ? null
      : String(rawEnd);
  if (start && end) {
    return `${start} to ${end}`;
  }
  return start ?? end;
}

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
}

function summarizeExifRange(
  clause: FilterClause | undefined,
  key: ExifRangeKey,
  range: NumericRange | null | undefined,
): string | null {
  if (
    !clause ||
    clause.operator !== "between" ||
    !Array.isArray(clause.value)
  ) {
    return null;
  }
  const first = Number(clause.value[0]);
  const second = Number(clause.value[1]);
  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    return null;
  }
  const low = Math.min(first, second);
  const high = Math.max(first, second);
  if (
    range &&
    (low <= range.min + 1e-6 * Math.max(1, Math.abs(range.min)) &&
      high >= range.max - 1e-6 * Math.max(1, Math.abs(range.max)))
  ) {
    return null;
  }
  const scale = STOP_SCALES[key];
  if (nearlyEqual(low, high)) {
    return scale.format(low);
  }
  return `${scale.format(low)} to ${scale.format(high)}`;
}

/**
 * Build the chart subtitle parts describing the active filters, in the
 * display order used by the results card and exported chart image.
 */
export function summarizeFilters(
  filterSet: FilterSet,
  context: FilterSummaryContext = {},
): string[] {
  const filters = filterSet.filters;
  const parts: Array<string | null> = [
    summarizeSelection(
      findClause(filters, COMMON_FILTER_IDS.camera, "camera"),
      "camera",
      context.cameraOptions ?? [],
    ),
    summarizeSelection(
      findClause(filters, COMMON_FILTER_IDS.lens, "lens"),
      "lens",
      context.lensOptions ?? [],
    ),
    summarizeRating(
      findClause(filters, COMMON_FILTER_IDS.rating, "rating"),
    ),
    summarizeExportStatus(
      findClause(filters, COMMON_FILTER_IDS.exportStatus, "exported"),
    ),
    summarizeDateRange(findClause(filters, COMMON_FILTER_IDS.date)),
  ];

  for (const key of EXIF_RANGE_ORDER) {
    parts.push(
      summarizeExifRange(
        findClause(filters, COMMON_FILTER_IDS[key], key),
        key,
        context.ranges?.[key],
      ),
    );
  }

  return parts.filter((part): part is string => part !== null);
}
