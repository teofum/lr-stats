export { loadCatalogFromFile, openCatalog } from "./loader";
export {
  assertLightroomCatalog,
  queryCatalogStats,
} from "./queries";
export type {
  BreakdownEntry,
  CatalogStats,
  DailyPhotoCount,
} from "./types";
export {
  AXIS_PROPERTIES,
  COLOR_LABEL_VALUES,
  CUSTOM_FILTER_PROPERTIES,
  FILTER_PROPERTIES,
  GROUP_PROPERTIES,
  METRICS,
  METRIC_LIST,
  PROPERTIES,
  PROPERTY_LIST,
  findProperty,
  formatPropertyValue,
  getMetric,
  getProperty,
  operatorsForProperty,
  type JoinKey,
  type MetricDefinition,
  type PropertyDefinition,
  type PropertyId,
  type PropertyOption,
} from "./properties";
export {
  QueryBuildError,
  compilePropertyCounts,
  compileStatsQuery,
} from "./query-builder";
export { executeQueryPlan, executeSql } from "./engine";
export { buildChartData } from "./chart-data";
export {
  queryPropertyCounts,
  queryPropertyOptions,
  queryPropertyRange,
  type NumericRange,
} from "./facets";
export {
  COMMON_FILTER_IDS,
  isCommonFilterId,
} from "./common-filters";
export {
  summarizeFilters,
  type FilterSummaryContext,
} from "./filter-summary";
export {
  STOP_SCALES,
  getStopBounds,
  type ExifRangeKey,
  type StopScale,
} from "./stop-scales";
export {
  RESULT_FILTER_KINDS,
  applyResultFilters,
  shouldKeepSeries,
  type ResultFilterKindOption,
} from "./result-filters";
export type {
  ChartData,
  ChartDatum,
  ChartDisplayOptions,
  ChartSeries,
  ChartType,
  FilterBound,
  FilterClause,
  FilterOperator,
  FilterScalar,
  FilterSet,
  FilterValue,
  MetricId,
  PropertyValueType,
  QueryDimensionMeta,
  QueryMetricMeta,
  QueryPlan,
  QueryPlanMeta,
  QueryTableColumn,
  QueryTableData,
  RawQueryResult,
  ResultFilter,
  ResultFilterKind,
  SqlParam,
  SqlQuery,
  StatsQuery,
} from "./query-types";
