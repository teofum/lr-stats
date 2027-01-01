"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Database } from "sql.js";
import {
  ChartArea,
  ChartColumn,
  ChartLine,
  Plus,
  Table2,
} from "lucide-react";
import {
  AXIS_PROPERTIES,
  CUSTOM_FILTER_PROPERTIES,
  GROUP_PROPERTIES,
  METRIC_LIST,
  PROPERTY_LIST,
  buildChartData,
  compileStatsQuery,
  executeQueryPlan,
  getMetric,
  getProperty,
  isCommonFilterId,
  summarizeFilters,
  queryPropertyCounts,
  queryPropertyOptions,
  queryPropertyRange,
  type ChartType,
  type ExifRangeKey,
  type FilterSet,
  type NumericRange,
  type PropertyOption,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Collapsible } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { NumberInput } from "@/components/ui/number-input";
import { SectionHeading } from "@/components/ui/section-heading";
import { Select, SelectItem } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";
import ChartPngExport from "./chart-png-export";
import ColorLabelFilter from "./color-label-filter";
import ExportStatusFilter from "./export-status-filter";
import FilterRow from "./filter-row";
import MetadataFilters from "./metadata-filters";
import StarRatingFilter from "./star-rating-filter";
import StatsChart from "./stats-chart";
import StatsTable from "./stats-table";
import YearDateFilter from "./year-date-filter";

const X_AXIS_OPTIONS = AXIS_PROPERTIES.map((property) => ({
  value: property.id,
  label: property.label,
}));
const Y_AXIS_OPTIONS = METRIC_LIST.map((metric) => ({
  value: metric.id,
  label: metric.label,
}));

const CHART_TYPE_OPTIONS = [
  { value: "bar", label: "Bar", icon: ChartColumn },
  { value: "line", label: "Line", icon: ChartLine },
  { value: "area", label: "Area", icon: ChartArea },
] as const;

function switchLabelClass(enabled: boolean): string {
  return `inline-flex items-center gap-2 text-sm ${
    enabled
      ? "cursor-pointer text-neutral-700 dark:text-neutral-300"
      : "cursor-not-allowed text-neutral-400 dark:text-neutral-500"
  }`;
}

function parsePositiveInteger(raw: string): number | null {
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}

interface ChartsBuilderProps {
  db: Database;
}

export default function ChartsBuilder({ db }: ChartsBuilderProps) {
  const filterSets = useQueryStore((state) => state.filterSets);
  const queries = useQueryStore((state) => state.queries);
  const activeQueryId = useQueryStore((state) => state.activeQueryId);
  const addFilter = useQueryStore((state) => state.addFilter);
  const clearCustomFilters = useQueryStore((state) => state.clearCustomFilters);
  const clearMetadataFilters = useQueryStore(
    (state) => state.clearMetadataFilters,
  );
  const updateQuery = useQueryStore((state) => state.updateQuery);
  const updateDisplay = useQueryStore((state) => state.updateDisplay);
  const setMinResultsFilter = useQueryStore(
    (state) => state.setMinResultsFilter,
  );
  const [view, setView] = useState<"chart" | "table">("chart");
  const [minResultsInput, setMinResultsInput] = useState<string | null>(null);
  const [metadataResetKey, setMetadataResetKey] = useState(0);

  const query = queries[activeQueryId];
  const filterSet = query ? filterSets[query.filterSetId] : undefined;
  const activeFilterSetId = query?.filterSetId;
  const [metadataOpen, setMetadataOpen] = useState(false);
  const [propertyCounts, setPropertyCounts] = useState<{
    camera: Record<string, number>;
    lens: Record<string, number>;
  } | null>(null);
  const countTimerRef = useRef<number | null>(null);
  const countedFilterSetRef = useRef<FilterSet | null>(null);

  const computePropertyCounts = useCallback(
    (targetFilterSet: FilterSet) => {
      countedFilterSetRef.current = targetFilterSet;
      setPropertyCounts({
        camera: queryPropertyCounts(db, "camera", targetFilterSet),
        lens: queryPropertyCounts(db, "lens", targetFilterSet),
      });
    },
    [db],
  );

  const flushPropertyCounts = useCallback(() => {
    if (countTimerRef.current !== null) {
      window.clearTimeout(countTimerRef.current);
      countTimerRef.current = null;
    }
    if (!activeFilterSetId) {
      return;
    }
    const latest = useQueryStore.getState().filterSets[activeFilterSetId];
    if (latest) {
      computePropertyCounts(latest);
    }
  }, [activeFilterSetId, computePropertyCounts]);

  useEffect(() => {
    if (!metadataOpen || !filterSet) {
      return;
    }
    if (countedFilterSetRef.current === filterSet) {
      return;
    }
    const timeoutId = window.setTimeout(() => {
      countTimerRef.current = null;
      computePropertyCounts(filterSet);
    }, 250);
    countTimerRef.current = timeoutId;
    return () => {
      window.clearTimeout(timeoutId);
      if (countTimerRef.current === timeoutId) {
        countTimerRef.current = null;
      }
    };
  }, [metadataOpen, filterSet, computePropertyCounts]);

  function handleMetadataOpenChange(open: boolean) {
    setMetadataOpen(open);
    if (open) {
      flushPropertyCounts();
      return;
    }
    if (countTimerRef.current !== null) {
      window.clearTimeout(countTimerRef.current);
      countTimerRef.current = null;
    }
    countedFilterSetRef.current = null;
    setPropertyCounts(null);
  }

  const dynamicOptions = useMemo(() => {
    const entries = PROPERTY_LIST.filter(
      (property) => property.optionsSource === "distinct",
    ).map((property) => [
      property.id,
      queryPropertyOptions(db, property.id),
    ]);
    return Object.fromEntries(entries) as Record<string, PropertyOption[]>;
  }, [db]);

  const yearRange = useMemo(
    () => queryPropertyRange(db, "captureYear"),
    [db],
  );

  const metadataRanges = useMemo<
    Record<ExifRangeKey, NumericRange | null>
  >(
    () => ({
      focalLength: queryPropertyRange(db, "focalLength"),
      aperture: queryPropertyRange(db, "aperture"),
      shutterSpeed: queryPropertyRange(db, "shutterSpeed"),
      iso: queryPropertyRange(db, "iso"),
    }),
    [db],
  );

  const evaluation = useMemo(() => {
    if (!query || !filterSet) {
      return { chartData: null, error: "Query configuration is missing." };
    }
    try {
      const plan = compileStatsQuery(query, filterSet);
      const results = executeQueryPlan(db, plan);
      const chartData = buildChartData(results, plan);
      return { chartData, error: null as string | null };
    } catch (err) {
      return {
        chartData: null,
        error: err instanceof Error ? err.message : "Could not run this query.",
      };
    }
  }, [db, query, filterSet]);

  if (!query || !filterSet) {
    return null;
  }

  const groupOptions = [
    { value: "__none__", label: "None" },
    ...GROUP_PROPERTIES.filter((property) => property.id !== query.xAxis).map(
      (property) => ({ value: property.id, label: property.label }),
    ),
  ];
  const customFilters = filterSet.filters.filter(
    (filter) => !isCommonFilterId(filter.id),
  );

  const { chartData, error } = evaluation;
  const isEmpty = chartData !== null && chartData.data.length === 0;
  const hasGroups = query.groupBy !== null;
  const canStack = hasGroups && query.display.chartType !== "line";
  const minResultsFilter = query.display.resultFilters.find(
    (filter) => filter.kind === "minResults",
  );
  const minResultsEnabled = minResultsFilter !== undefined;
  const minResults = minResultsFilter?.value ?? 1;
  const resultsTitle = `${getMetric(query.yAxis).label} by ${getProperty(query.xAxis).label}${
    query.groupBy ? ` and ${getProperty(query.groupBy).label}` : ""
  }`;
  const filterSummary = summarizeFilters(filterSet, {
    cameraOptions: dynamicOptions.camera,
    lensOptions: dynamicOptions.lens,
    ranges: metadataRanges,
  });
  const resultsSubtitle = chartData
    ? filterSummary.length > 0
      ? filterSummary.join(" · ")
      : "No filters applied"
    : "Adjust the query above to see results.";

  const filterSetId = filterSet.id;

  function handleAddFilter(propertyId: string) {
    const property = getProperty(propertyId);
    const firstOption =
      property.options?.[0] ?? dynamicOptions[property.id]?.[0];
    const value =
      firstOption?.value ?? (property.type === "boolean" ? "true" : "");
    addFilter(filterSetId, propertyId, value);
  }

  function handleClearMetadataFilters() {
    clearMetadataFilters(filterSetId);
    setMetadataResetKey((key) => key + 1);
    if (metadataOpen) {
      flushPropertyCounts();
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="x-axis"
              className="block cursor-pointer text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
            >
              Dimension
            </label>
            <Select
              value={query.xAxis}
              onValueChange={(value) =>
                updateQuery(query.id, { xAxis: value })
              }
              triggerProps={{ id: "x-axis", "aria-label": "Dimension" }}
            >
              {X_AXIS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="y-axis"
              className="block cursor-pointer text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
            >
              Metric
            </label>
            <Select
              value={query.yAxis}
              onValueChange={(value) =>
                updateQuery(query.id, {
                  yAxis: value as typeof query.yAxis,
                })
              }
              triggerProps={{ id: "y-axis", "aria-label": "Metric" }}
            >
              {Y_AXIS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="group-by"
              className="block cursor-pointer text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400"
            >
              Group by
            </label>
            <Select
              value={query.groupBy ?? "__none__"}
              onValueChange={(value) =>
                updateQuery(query.id, {
                  groupBy: value === "__none__" ? null : value,
                })
              }
              triggerProps={{ id: "group-by", "aria-label": "Group by" }}
            >
              {groupOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ToggleGroup
            type="single"
            value={query.display.chartType}
            onValueChange={(value) => {
              if (value) {
                updateDisplay(query.id, { chartType: value as ChartType });
              }
            }}
            aria-label="Chart type"
          >
            {CHART_TYPE_OPTIONS.map((option) => {
              const Icon = option.icon;
              return (
                <ToggleItem key={option.value} value={option.value}>
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {option.label}
                </ToggleItem>
              );
            })}
          </ToggleGroup>

          <Switch
            checked={query.display.stacked}
            disabled={!canStack}
            onCheckedChange={(checked) =>
              updateDisplay(query.id, { stacked: checked })
            }
            aria-label="Stack series"
            labelClassName={switchLabelClass(canStack)}
          >
            Stack series
          </Switch>

          <div className="flex items-center" title={hasGroups ? undefined : "Requires Group by"}>
            <Switch
              checked={query.display.normalized}
              disabled={!hasGroups}
              onCheckedChange={(checked) =>
                updateDisplay(query.id, { normalized: checked })
              }
              aria-label="Normalize to percentages"
              labelClassName={switchLabelClass(hasGroups)}
            >
              Normalize to 100%
            </Switch>
          </div>

          {query.yAxis === "count" && (
            <div className={`ml-auto ${switchLabelClass(true)}`}>
              <Switch
                checked={minResultsEnabled}
                onCheckedChange={(checked) => {
                  const pending = minResultsInput
                    ? parsePositiveInteger(minResultsInput)
                    : null;
                  setMinResultsInput(null);
                  setMinResultsFilter(
                    query.id,
                    checked ? (pending ?? minResults) : null,
                  );
                }}
                aria-label="Show items with at least N results"
              />
              <label htmlFor="min-results">
                Show items with at least
              </label>
              <NumberInput
                id="min-results"
                inputMode="numeric"
                min={1}
                step={1}
                value={minResultsInput ?? String(minResults)}
                onValueChange={(raw) => {
                  if (!/^\d*$/.test(raw)) {
                    return;
                  }
                  setMinResultsInput(raw);
                  const parsed = parsePositiveInteger(raw);
                  if (minResultsEnabled && parsed !== null) {
                    setMinResultsFilter(query.id, parsed);
                  }
                }}
                onBlur={() => {
                  if (!minResultsInput) {
                    setMinResultsInput(null);
                    return;
                  }
                  const parsed = parsePositiveInteger(minResultsInput);
                  if (parsed === null || minResultsEnabled) {
                    setMinResultsInput(null);
                  }
                }}
                containerClassName="w-20"
              />
              <label htmlFor="min-results">results</label>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center gap-2">
          <SectionHeading className="min-w-0 flex-1">Filters</SectionHeading>
          <DropdownMenu
            align="end"
            trigger={
              <Button variant="ghost" size="xs">
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add filters...
              </Button>
            }
          >
            {CUSTOM_FILTER_PROPERTIES.map((property) => (
              <DropdownMenuItem
                key={property.id}
                onSelect={() => handleAddFilter(property.id)}
              >
                {property.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenu>
        </div>
        <div className="mt-2">
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <StarRatingFilter filterSetId={filterSet.id} />
            <ExportStatusFilter filterSetId={filterSet.id} />
            <ColorLabelFilter filterSetId={filterSet.id} />
            <YearDateFilter
              filterSetId={filterSet.id}
              yearRange={yearRange}
              onFilterCommit={metadataOpen ? flushPropertyCounts : undefined}
            />
          </div>

          <Collapsible
            title="Metadata"
            className="mt-4"
            open={metadataOpen}
            onOpenChange={handleMetadataOpenChange}
            action={
              <Button
                variant="ghost"
                size="xs"
                onClick={handleClearMetadataFilters}
              >
                Clear
              </Button>
            }
          >
            <MetadataFilters
              key={metadataResetKey}
              filterSetId={filterSet.id}
              cameraOptions={dynamicOptions.camera ?? []}
              lensOptions={dynamicOptions.lens ?? []}
              cameraCounts={propertyCounts?.camera ?? null}
              lensCounts={propertyCounts?.lens ?? null}
              ranges={metadataRanges}
              onFilterCommit={metadataOpen ? flushPropertyCounts : undefined}
            />
          </Collapsible>

          {customFilters.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center gap-2">
                <SectionHeading className="min-w-0 flex-1">
                  Custom filters
                </SectionHeading>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => clearCustomFilters(filterSet.id)}
                >
                  Clear
                </Button>
              </div>
              <div className="mt-2 space-y-2">
                {customFilters.map((filter) => (
                  <FilterRow
                    key={filter.id}
                    filter={filter}
                    filterSetId={filterSet.id}
                    dynamicOptions={dynamicOptions}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <Tabs
          value={view}
          onValueChange={(value) => setView(value as "chart" | "table")}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>{resultsTitle}</CardTitle>
              <CardDescription>{resultsSubtitle}</CardDescription>
            </div>

            {chartData && !isEmpty && (
              <TabsList>
                <TabsTrigger value="chart">
                  <ChartColumn className="h-3.5 w-3.5" aria-hidden="true" />
                  Chart
                </TabsTrigger>
                <TabsTrigger value="table">
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Table
                </TabsTrigger>
              </TabsList>
            )}
          </div>

          {error ? (
            <Alert className="mt-4">{error}</Alert>
          ) : isEmpty ? (
            <EmptyState className="mt-6 py-10">
              No data matches the current filters and display options.
            </EmptyState>
          ) : chartData ? (
            <div className="mt-4">
              <TabsContent value="chart">
                <StatsChart chartData={chartData} />
                <ChartPngExport
                  chartData={chartData}
                  title={resultsTitle}
                  subtitle={resultsSubtitle}
                />
              </TabsContent>
              <TabsContent value="table">
                <StatsTable chartData={chartData} />
              </TabsContent>
            </div>
          ) : null}
        </Tabs>
      </Card>
    </div>
  );
}
