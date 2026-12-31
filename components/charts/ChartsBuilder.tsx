"use client";

import { useMemo, useState } from "react";
import type { Database } from "sql.js";
import { ChartBar, ChartColumn, ChartLine, Plus, Table2 } from "lucide-react";
import { Switch, Tabs, ToggleGroup } from "radix-ui";
import {
  AXIS_PROPERTIES,
  GROUP_PROPERTIES,
  METRIC_LIST,
  PROPERTY_LIST,
  buildChartData,
  compileStatsQuery,
  executeQueryPlan,
  queryPropertyOptions,
  type ChartType,
  type PropertyOption,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import Select from "@/components/ui/Select";
import FilterRow from "./FilterRow";
import StatsChart from "./StatsChart";
import StatsTable from "./StatsTable";

const X_AXIS_OPTIONS = AXIS_PROPERTIES.map((property) => ({
  value: property.id,
  label: property.label,
}));
const Y_AXIS_OPTIONS = METRIC_LIST.map((metric) => ({
  value: metric.id,
  label: metric.label,
}));

interface ChartsBuilderProps {
  db: Database;
}

export default function ChartsBuilder({ db }: ChartsBuilderProps) {
  const filterSets = useQueryStore((state) => state.filterSets);
  const queries = useQueryStore((state) => state.queries);
  const activeQueryId = useQueryStore((state) => state.activeQueryId);
  const addFilter = useQueryStore((state) => state.addFilter);
  const updateQuery = useQueryStore((state) => state.updateQuery);
  const [view, setView] = useState<"chart" | "table">("chart");

  const query = queries[activeQueryId];
  const filterSet = query ? filterSets[query.filterSetId] : undefined;

  const dynamicOptions = useMemo(() => {
    const entries = PROPERTY_LIST.filter(
      (property) => property.optionsSource === "distinct",
    ).map((property) => [
      property.id,
      queryPropertyOptions(db, property.id),
    ]);
    return Object.fromEntries(entries) as Record<string, PropertyOption[]>;
  }, [db]);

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

  const { chartData, error } = evaluation;
  const isEmpty = chartData !== null && chartData.data.length === 0;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Filters</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Narrow which photos are included in all stats below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => addFilter(filterSet.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add filter
          </button>
        </div>

        {filterSet.filters.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            No filters applied — all photos in the catalog are included.
          </p>
        ) : (
          <div className="mt-4 space-y-2">
            {filterSet.filters.map((filter) => (
              <FilterRow
                key={filter.id}
                filter={filter}
                filterSetId={filterSet.id}
                dynamicOptions={dynamicOptions}
              />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Query settings
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Choose the dimension, metric, optional grouping, and chart style.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label
              htmlFor="x-axis"
              className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              X axis
            </label>
            <Select
              id="x-axis"
              value={query.xAxis}
              onValueChange={(value) =>
                updateQuery(query.id, { xAxis: value })
              }
              options={X_AXIS_OPTIONS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="y-axis"
              className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Y axis
            </label>
            <Select
              id="y-axis"
              value={query.yAxis}
              onValueChange={(value) =>
                updateQuery(query.id, {
                  yAxis: value as typeof query.yAxis,
                })
              }
              options={Y_AXIS_OPTIONS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="group-by"
              className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Group by
            </label>
            <Select
              id="group-by"
              value={query.groupBy ?? "__none__"}
              onValueChange={(value) =>
                updateQuery(query.id, {
                  groupBy: value === "__none__" ? null : value,
                })
              }
              options={groupOptions}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Chart type
            </span>
            <ToggleGroup.Root
              type="single"
              value={query.chartType}
              onValueChange={(value) => {
                if (value) {
                  updateQuery(query.id, { chartType: value as ChartType });
                }
              }}
              aria-label="Chart type"
              className="flex h-9 items-center gap-1 rounded-lg border border-zinc-300 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <ToggleGroup.Item
                value="bar"
                className="flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium text-zinc-600 transition-colors data-[state=on]:bg-zinc-100 data-[state=on]:text-zinc-900 dark:text-zinc-400 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50"
              >
                <ChartBar className="h-3.5 w-3.5" aria-hidden="true" />
                Bar
              </ToggleGroup.Item>
              <ToggleGroup.Item
                value="line"
                className="flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium text-zinc-600 transition-colors data-[state=on]:bg-zinc-100 data-[state=on]:text-zinc-900 dark:text-zinc-400 dark:data-[state=on]:bg-zinc-800 dark:data-[state=on]:text-zinc-50"
              >
                <ChartLine className="h-3.5 w-3.5" aria-hidden="true" />
                Line
              </ToggleGroup.Item>
            </ToggleGroup.Root>
          </div>
        </div>

        {query.groupBy && query.chartType === "bar" && (
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Switch.Root
              checked={query.stacked}
              onCheckedChange={(checked) =>
                updateQuery(query.id, { stacked: checked })
              }
              className="relative h-5 w-9 rounded-full bg-zinc-300 transition-colors data-[state=checked]:bg-zinc-900 dark:bg-zinc-700 dark:data-[state=checked]:bg-zinc-100"
            >
              <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-[18px] dark:bg-zinc-950 dark:data-[state=checked]:bg-zinc-900" />
            </Switch.Root>
            Stack series
          </label>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <Tabs.Root
          value={view}
          onValueChange={(value) => setView(value as "chart" | "table")}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Results</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {chartData
                  ? `${chartData.data.length} ${
                      chartData.data.length === 1 ? "category" : "categories"
                    }${query.groupBy ? ` · ${chartData.series.length} series` : ""}`
                  : "Adjust the query above to see results."}
              </p>
            </div>

            {chartData && !isEmpty && (
              <Tabs.List className="inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
                <Tabs.Trigger
                  value="chart"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium text-zinc-600 transition-colors data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm dark:text-zinc-400 dark:data-[state=active]:bg-zinc-800 dark:data-[state=active]:text-zinc-50"
                >
                  <ChartColumn className="h-3.5 w-3.5" aria-hidden="true" />
                  Chart
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="table"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium text-zinc-600 transition-colors data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm dark:text-zinc-400 dark:data-[state=active]:bg-zinc-800 dark:data-[state=active]:text-zinc-50"
                >
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Table
                </Tabs.Trigger>
              </Tabs.List>
            )}
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
            >
              {error}
            </div>
          ) : isEmpty ? (
            <p className="mt-6 rounded-lg border border-dashed border-zinc-300 px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
              No photos match the current filters.
            </p>
          ) : chartData ? (
            <div className="mt-4">
              <Tabs.Content value="chart">
                <StatsChart chartData={chartData} />
              </Tabs.Content>
              <Tabs.Content value="table">
                <StatsTable chartData={chartData} />
              </Tabs.Content>
            </div>
          ) : null}
        </Tabs.Root>
      </section>
    </div>
  );
}
