"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartData } from "@/lib/catalog";

const CHART_COLORS = [
  "#3b82f6",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#6366f1",
];

const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  borderColor: "#3f3f46",
  borderRadius: "8px",
  color: "#fafafa",
  fontSize: "12px",
};

interface StatsChartProps {
  chartData: ChartData;
}

export default function StatsChart({ chartData }: StatsChartProps) {
  const { data, series, xLabel, yLabel, yDecimals, chartType, stacked } =
    chartData;
  const formatter = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: yDecimals,
  });
  const angled = data.length > 6;
  const tickInterval = data.length > 18 ? "preserveStartEnd" : 0;

  const xAxis = (
    <XAxis
      dataKey="x"
      interval={tickInterval}
      angle={angled ? -30 : 0}
      textAnchor={angled ? "end" : "middle"}
      height={angled ? 78 : 30}
      tickMargin={8}
      tick={{ fontSize: 11, fill: "currentColor" }}
      tickLine={false}
      axisLine={{ stroke: "currentColor" }}
    />
  );
  const yAxis = (
    <YAxis
      allowDecimals={yDecimals > 0}
      width={56}
      tick={{ fontSize: 11, fill: "currentColor" }}
      tickLine={false}
      axisLine={{ stroke: "currentColor" }}
      tickFormatter={(value: number) => formatter.format(value)}
    />
  );
  const grid = (
    <CartesianGrid
      strokeDasharray="3 3"
      stroke="currentColor"
      className="text-zinc-200 dark:text-zinc-800"
    />
  );
  const tooltip = (
    <Tooltip
      cursor={{ fill: "rgba(161, 161, 170, 0.12)" }}
      contentStyle={TOOLTIP_STYLE}
      labelStyle={{ color: "#fafafa", fontWeight: 600 }}
      wrapperStyle={{ outline: "none" }}
    />
  );
  const legend = (
    <Legend
      verticalAlign="bottom"
      wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
    />
  );

  return (
    <figure className="w-full">
      <div className="h-[420px] w-full text-zinc-500 dark:text-zinc-400">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "line" ? (
            <LineChart
              data={data}
              margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
            >
              {grid}
              {xAxis}
              {yAxis}
              {tooltip}
              {legend}
              {series.map((entry, index) => (
                <Line
                  key={entry.key}
                  type="monotone"
                  dataKey={entry.key}
                  name={entry.label}
                  stroke={CHART_COLORS[index % CHART_COLORS.length]}
                  strokeWidth={2}
                  dot={data.length <= 24 ? { r: 2 } : false}
                  activeDot={{ r: 4 }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart
              data={data}
              margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
            >
              {grid}
              {xAxis}
              {yAxis}
              {tooltip}
              {legend}
              {series.map((entry, index) => (
                <Bar
                  key={entry.key}
                  dataKey={entry.key}
                  name={entry.label}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                  stackId={stacked ? "stack" : undefined}
                  radius={stacked ? undefined : [3, 3, 0, 0]}
                  maxBarSize={48}
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        {yLabel} by {xLabel}
      </figcaption>
    </figure>
  );
}
