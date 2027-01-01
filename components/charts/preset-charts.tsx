"use client";

import { useMemo } from "react";
import type { Database } from "sql.js";
import {
  buildChartData,
  compileStatsQuery,
  executeQueryPlan,
  queryPropertyRange,
  type FilterSet,
  type StatsQuery,
} from "@/lib/catalog";
import { Alert } from "@/components/ui/alert";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import StatsChart from "./stats-chart";

interface PresetChartDefinition {
  id: string;
  title: string;
  description: string;
  query: StatsQuery;
  filterSet: FilterSet;
}

function buildPresetCharts(db: Database): PresetChartDefinition[] {
  const yearRange = queryPropertyRange(db, "captureYear");
  const lastTenYearsStart = yearRange
    ? Math.floor(yearRange.max) - 9
    : new Date().getFullYear() - 9;

  const lastTenYearsFilterSet: FilterSet = {
    id: "preset-last-10-years",
    name: "Last 10 years",
    filters: [
      {
        id: "preset-last-10-years-filter",
        property: "captureYear",
        operator: "gte",
        value: lastTenYearsStart,
      },
    ],
  };

  const allPhotosFilterSet: FilterSet = {
    id: "preset-all-photos",
    name: "All photos",
    filters: [],
  };

  return [
    {
      id: "preset-photos-by-month",
      title: "Photos by year and month",
      description: "Capture year and month · Last 10 years",
      filterSet: lastTenYearsFilterSet,
      query: {
        id: "preset-photos-by-month",
        name: "Photos by year and month",
        filterSetId: lastTenYearsFilterSet.id,
        xAxis: "captureMonth",
        yAxis: "count",
        groupBy: null,
        display: {
          chartType: "line",
          stacked: false,
          normalized: false,
          resultFilters: [],
        },
      },
    },
    {
      id: "preset-photos-by-year-lens",
      title: "Photos by year grouped by lens",
      description: "Last 10 years · At least 40 results · Normalized",
      filterSet: lastTenYearsFilterSet,
      query: {
        id: "preset-photos-by-year-lens",
        name: "Photos by year grouped by lens",
        filterSetId: lastTenYearsFilterSet.id,
        xAxis: "captureYear",
        yAxis: "count",
        groupBy: "lens",
        display: {
          chartType: "area",
          stacked: true,
          normalized: true,
          resultFilters: [
            { id: "preset-min-results", kind: "minResults", value: 40 },
          ],
        },
      },
    },
    {
      id: "preset-photos-by-focal-length",
      title: "Photos by focal length",
      description: "Images grouped by EXIF focal length",
      filterSet: allPhotosFilterSet,
      query: {
        id: "preset-photos-by-focal-length",
        name: "Photos by focal length",
        filterSetId: allPhotosFilterSet.id,
        xAxis: "focalLength",
        yAxis: "count",
        groupBy: null,
        display: {
          chartType: "bar",
          stacked: false,
          normalized: false,
          resultFilters: [],
        },
      },
    },
    {
      id: "preset-photos-by-rating-export",
      title: "Photos by star rating grouped by export status",
      description: "Stacked bar chart",
      filterSet: allPhotosFilterSet,
      query: {
        id: "preset-photos-by-rating-export",
        name: "Photos by star rating grouped by export status",
        filterSetId: allPhotosFilterSet.id,
        xAxis: "rating",
        yAxis: "count",
        groupBy: "exported",
        display: {
          chartType: "bar",
          stacked: true,
          normalized: false,
          resultFilters: [],
        },
      },
    },
  ];
}

interface PresetChartCardProps {
  db: Database;
  preset: PresetChartDefinition;
}

function PresetChartCard({ db, preset }: PresetChartCardProps) {
  const evaluation = useMemo(() => {
    try {
      const plan = compileStatsQuery(preset.query, preset.filterSet);
      const results = executeQueryPlan(db, plan);
      const chartData = buildChartData(results, plan);
      return { chartData, error: null as string | null };
    } catch (err) {
      return {
        chartData: null,
        error:
          err instanceof Error ? err.message : "Could not run this chart.",
      };
    }
  }, [db, preset]);

  const { chartData, error } = evaluation;
  const isEmpty = chartData !== null && chartData.data.length === 0;

  return (
    <Card>
      <header className="mb-4">
        <CardTitle>{preset.title}</CardTitle>
        <CardDescription>{preset.description}</CardDescription>
      </header>

      {error ? (
        <Alert>{error}</Alert>
      ) : isEmpty ? (
        <EmptyState className="py-10">No data matches this chart.</EmptyState>
      ) : chartData ? (
        <StatsChart chartData={chartData} />
      ) : null}
    </Card>
  );
}

interface PresetChartsProps {
  db: Database;
}

export default function PresetCharts({ db }: PresetChartsProps) {
  const presets = useMemo(() => buildPresetCharts(db), [db]);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
        Preset charts
      </h2>
      <div className="grid gap-6 lg:grid-cols-2">
        {presets.map((preset) => (
          <PresetChartCard key={preset.id} db={db} preset={preset} />
        ))}
      </div>
    </section>
  );
}
