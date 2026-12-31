export type PropertyValueType =
  | "string"
  | "number"
  | "date"
  | "boolean"
  | "enum";

export type FilterOperator =
  | "eq"
  | "neq"
  | "in"
  | "notIn"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "between"
  | "contains"
  | "isSet"
  | "isNotSet";

export type FilterScalar = string | number | boolean;
export type FilterBound = FilterScalar | null;
export type FilterValue =
  | FilterScalar
  | FilterScalar[]
  | [FilterBound, FilterBound]
  | null;

export interface FilterClause {
  id: string;
  property: string;
  operator: FilterOperator;
  value: FilterValue;
}

/**
 * Filters live in their own type/id so multiple queries can reference and
 * share the same filter set later.
 */
export interface FilterSet {
  id: string;
  name: string;
  filters: FilterClause[];
}

export type MetricId =
  | "count"
  | "avgRating"
  | "avgIso"
  | "avgAperture"
  | "avgFocalLength";

export type ChartType = "bar" | "line" | "area";

export type ResultFilterKind = "minResults" | "topN";

export interface ResultFilter {
  id: string;
  kind: ResultFilterKind;
  value: number;
}

export interface ChartDisplayOptions {
  chartType: ChartType;
  stacked: boolean;
  normalized: boolean;
  resultFilters: ResultFilter[];
}

export interface StatsQuery {
  id: string;
  name: string;
  filterSetId: string;
  xAxis: string;
  yAxis: MetricId;
  groupBy: string | null;
  display: ChartDisplayOptions;
}

export type SqlParam = string | number | null;

export interface SqlQuery {
  key: string;
  sql: string;
  params: SqlParam[];
}

export interface QueryDimensionMeta {
  property: string;
  label: string;
  type: PropertyValueType;
  sort: "value" | "count";
}

export interface QueryMetricMeta {
  metric: MetricId;
  label: string;
  decimals: number;
}

export interface QueryPlanMeta {
  x: QueryDimensionMeta;
  y: QueryMetricMeta;
  groupBy: QueryDimensionMeta | null;
  display: ChartDisplayOptions;
}

/**
 * Output of the pure query compiler: one or more SQL statements to execute
 * plus metadata needed to reshape the results.
 */
export interface QueryPlan {
  queries: SqlQuery[];
  meta: QueryPlanMeta;
}

export interface RawQueryResult {
  key: string;
  columns: string[];
  rows: Array<Record<string, unknown>>;
}

export interface ChartSeries {
  key: string;
  label: string;
}

export interface ChartDatum {
  x: string;
  [seriesKey: string]: string | number | null;
}

export interface QueryTableColumn {
  key: string;
  label: string;
  align: "left" | "right";
}

export interface QueryTableData {
  columns: QueryTableColumn[];
  rows: Array<Record<string, string | number | null>>;
}

export interface ChartData {
  data: ChartDatum[];
  series: ChartSeries[];
  table: QueryTableData;
  xLabel: string;
  yLabel: string;
  yDecimals: number;
  chartType: ChartType;
  stacked: boolean;
  normalized: boolean;
}
