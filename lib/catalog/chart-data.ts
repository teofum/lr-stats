import {
  formatPropertyValue,
  getProperty,
  type PropertyDefinition,
} from "./properties";
import { applyResultFilters, shouldKeepSeries } from "./result-filters";
import type {
  ChartData,
  ChartDatum,
  ChartSeries,
  QueryDimensionMeta,
  QueryPlan,
  RawQueryResult,
} from "./query-types";

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function valueKey(value: unknown): string {
  if (value === null || value === undefined) {
    return "null";
  }
  return `${typeof value}:${String(value)}`;
}

function compareRawValues(a: unknown, b: unknown, type: string): number {
  if (type === "number" || type === "boolean") {
    const left = toNumber(a) ?? 0;
    const right = toNumber(b) ?? 0;
    return left - right;
  }
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function formatValueForMeta(meta: QueryDimensionMeta, value: unknown): string {
  const property: PropertyDefinition = getProperty(meta.property);
  return formatPropertyValue(property, value);
}

function makeNumberFormatter(decimals: number): Intl.NumberFormat {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: decimals,
  });
}

interface CategoryBucket {
  key: string;
  raw: unknown;
  label: string;
  total: number;
  values: Map<string, number | null>;
  gap?: boolean;
}

function parseMonthIndex(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1 || year > 9999 || month < 1 || month > 12) {
    return null;
  }
  return year * 12 + (month - 1);
}

function parseDayIndex(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return Math.floor(date.getTime() / 86400000);
}

function formatDayIndex(index: number): string {
  const date = new Date(index * 86400000);
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fillCategoryGaps(
  buckets: CategoryBucket[],
  meta: QueryDimensionMeta,
): CategoryBucket[] {
  if (!meta.fillGaps || buckets.length === 0) {
    return buckets;
  }

  const gapBucket = (raw: unknown): CategoryBucket => ({
    key: valueKey(raw),
    raw,
    label: formatValueForMeta(meta, raw),
    total: 0,
    values: new Map(),
    gap: true,
  });

  if (meta.fillGaps === "year") {
    const years = buckets
      .map((bucket) => toNumber(bucket.raw))
      .filter(
        (year): year is number =>
          year !== null &&
          Number.isInteger(year) &&
          year >= 1 &&
          year <= 9999,
      );
    if (years.length === 0) {
      return buckets;
    }
    const existing = new Set(years);
    const min = Math.min(...years);
    const max = Math.max(...years);
    const result = [...buckets];
    for (let year = min; year <= max; year += 1) {
      if (!existing.has(year)) {
        result.push(gapBucket(year));
      }
    }
    return result;
  }

  if (meta.fillGaps === "day") {
    const days = buckets
      .map((bucket) => parseDayIndex(bucket.raw))
      .filter((day): day is number => day !== null);
    if (days.length === 0) {
      return buckets;
    }
    const existing = new Set(days);
    const min = Math.min(...days);
    const max = Math.max(...days);
    const result = [...buckets];
    for (let day = min; day <= max; day += 1) {
      if (!existing.has(day)) {
        result.push(gapBucket(formatDayIndex(day)));
      }
    }
    return result;
  }

  const indices = buckets
    .map((bucket) => parseMonthIndex(bucket.raw))
    .filter((index): index is number => index !== null);
  if (indices.length === 0) {
    return buckets;
  }
  const existing = new Set(indices);
  const min = Math.min(...indices);
  const max = Math.max(...indices);
  const result = [...buckets];
  for (let index = min; index <= max; index += 1) {
    if (existing.has(index)) {
      continue;
    }
    const year = Math.floor(index / 12);
    const month = (index % 12) + 1;
    const raw = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
    result.push(gapBucket(raw));
  }
  return result;
}

export function buildChartData(
  results: RawQueryResult[],
  plan: QueryPlan,
): ChartData {
  const result =
    results.find((entry) => entry.key === "stats") ?? results[0] ?? null;
  const rawRows = result?.rows ?? [];
  const { x, y, groupBy, display } = plan.meta;

  const xBuckets = new Map<string, CategoryBucket>();
  const groupRawByKey = new Map<string, unknown>();
  const groupLabelByKey = new Map<string, string>();

  for (const row of rawRows) {
    const rawX = row.x_value;
    const rawGroup = row.group_value;
    const metricValue = toNumber(row.metric_value);

    const xKey = valueKey(rawX);
    let xBucket = xBuckets.get(xKey);
    if (!xBucket) {
      xBucket = {
        key: xKey,
        raw: rawX,
        label: formatValueForMeta(x, rawX),
        total: 0,
        values: new Map(),
      };
      xBuckets.set(xKey, xBucket);
    }
    if (metricValue !== null) {
      xBucket.total += metricValue;
    }

    if (groupBy) {
      const groupKey = valueKey(rawGroup);
      if (!groupRawByKey.has(groupKey)) {
        groupRawByKey.set(groupKey, rawGroup);
        groupLabelByKey.set(groupKey, formatValueForMeta(groupBy, rawGroup));
      }
      xBucket.values.set(groupKey, metricValue);
    } else {
      xBucket.values.set("value", metricValue);
    }
  }

  // Post-query min-results filtering only applies to photo-count metrics.
  const activeResultFilters =
    y.metric === "count"
      ? display.resultFilters
      : display.resultFilters.filter((filter) => filter.kind !== "minResults");

  // Post-query result filters act on category totals before sorting/normalizing.
  let xList = applyResultFilters([...xBuckets.values()], activeResultFilters);

  // Recompute group/series totals from the categories that survived filtering.
  const groupMeta = new Map<
    string,
    { raw: unknown; label: string; total: number }
  >();
  if (groupBy) {
    for (const bucket of xList) {
      for (const [groupKey, value] of bucket.values.entries()) {
        let info = groupMeta.get(groupKey);
        if (!info) {
          info = {
            raw: groupRawByKey.get(groupKey),
            label: groupLabelByKey.get(groupKey) ?? "Unknown",
            total: 0,
          };
          groupMeta.set(groupKey, info);
        }
        if (value !== null) {
          info.total += value;
        }
      }
    }

    // Drop series that fall below the minimum in every surviving category.
    for (const groupKey of [...groupMeta.keys()]) {
      const values = xList.map(
        (bucket) => bucket.values.get(groupKey) ?? null,
      );
      if (!shouldKeepSeries(activeResultFilters, values)) {
        groupMeta.delete(groupKey);
      }
    }
  }

  xList = fillCategoryGaps(xList, x);

  xList = [...xList].sort((a, b) => {
    if (x.sort === "count") {
      return b.total - a.total || a.label.localeCompare(b.label);
    }
    return compareRawValues(a.raw, b.raw, x.type);
  });

  const series: ChartSeries[] = [];
  const groupKeyToSeries = new Map<string, string>();

  if (groupBy) {
    const groups = [...groupMeta.entries()].sort(([, a], [, b]) => {
      if (groupBy.sort === "count") {
        return (
          b.total - a.total ||
          a.label.localeCompare(b.label, undefined, { numeric: true })
        );
      }
      return compareRawValues(a.raw, b.raw, groupBy.type);
    });
    groups.forEach(([groupKey], index) => {
      const seriesKey = `series_${index}`;
      groupKeyToSeries.set(groupKey, seriesKey);
      series.push({ key: seriesKey, label: groupMeta.get(groupKey)!.label });
    });
  } else {
    series.push({ key: "value", label: y.label });
  }

  const shouldNormalize = display.normalized && groupBy !== null;
  const emptyValue = y.metric === "count" ? 0 : null;

  const data: ChartDatum[] = xList.map((bucket) => {
    const datum: ChartDatum = { x: bucket.label };

    if (shouldNormalize) {
      let categoryTotal = 0;
      for (const groupKey of groupMeta.keys()) {
        const value = bucket.values.get(groupKey);
        if (typeof value === "number") {
          categoryTotal += value;
        }
      }

      for (const groupKey of groupMeta.keys()) {
        const seriesKey = groupKeyToSeries.get(groupKey);
        if (!seriesKey) {
          continue;
        }
        const value = bucket.values.get(groupKey);
        const numeric = typeof value === "number" ? value : 0;
        datum[seriesKey] =
          categoryTotal > 0 ? (numeric / categoryTotal) * 100 : 0;
      }
    } else if (groupBy) {
      for (const groupKey of groupMeta.keys()) {
        const seriesKey = groupKeyToSeries.get(groupKey);
        if (!seriesKey) {
          continue;
        }
        const value = bucket.values.get(groupKey);
        datum[seriesKey] = value ?? (bucket.gap ? 0 : emptyValue);
      }
    } else {
      datum.value = bucket.values.get("value") ?? (bucket.gap ? 0 : emptyValue);
    }

    return datum;
  });

  const yDecimals = shouldNormalize ? 1 : y.decimals;
  const formatter = makeNumberFormatter(yDecimals);
  const formatMetric = (value: number): string =>
    shouldNormalize
      ? `${formatter.format(value)}%`
      : formatter.format(value);

  const tableColumns = [
    { key: "x", label: x.label, align: "left" as const },
    ...series.map((entry) => ({
      key: entry.key,
      label: entry.label,
      align: "right" as const,
    })),
  ];
  const tableRows = data.map((datum) => {
    const tableRow: Record<string, string | number | null> = {
      x: datum.x,
    };
    for (const entry of series) {
      const value = datum[entry.key];
      tableRow[entry.key] =
        typeof value === "number" ? formatMetric(value) : null;
    }
    return tableRow;
  });

  return {
    data,
    series,
    table: { columns: tableColumns, rows: tableRows },
    xLabel: x.label,
    yLabel: y.label,
    yDecimals,
    chartType: display.chartType,
    stacked: display.stacked,
    normalized: shouldNormalize,
  };
}
