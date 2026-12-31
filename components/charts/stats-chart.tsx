"use client";

import cn from "classnames";
import {
  Area,
  AreaChart,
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

interface TooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  formatValue: (value: number) => string;
}

function ChartTooltip({
  active,
  payload,
  label,
  formatValue,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 shadow-lg">
      {label !== undefined && (
        <p className="mb-1.5 font-semibold text-zinc-100">{label}</p>
      )}
      <ul className="space-y-1">
        {payload.map((item, index) => {
          const isZero = item.value === 0 || item.value === "0";
          return (
            <li
              key={`${item.dataKey ?? item.name ?? index}`}
              className={cn(
                "flex items-center justify-between gap-4",
                isZero && "opacity-40",
              )}
            >
              <span className="flex items-center gap-1.5 text-zinc-300">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color ?? "#a1a1aa" }}
                />
                {item.name ?? item.dataKey ?? "Value"}
              </span>
              <span className="font-mono tabular-nums text-zinc-100">
                {typeof item.value === "number"
                  ? formatValue(item.value)
                  : String(item.value ?? "—")}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface StatsChartProps {
  chartData: ChartData;
}

export default function StatsChart({ chartData }: StatsChartProps) {
  const {
    data,
    series,
    xLabel,
    yLabel,
    yDecimals,
    chartType,
    stacked,
    normalized,
  } = chartData;
  const formatter = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: yDecimals,
  });
  const formatValue = (value: number) =>
    normalized ? `${formatter.format(value)}%` : formatter.format(value);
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
      tickFormatter={(value: number) => formatValue(value)}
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
      cursor={
        chartType === "bar"
          ? { fill: "rgba(161, 161, 170, 0.12)" }
          : { stroke: "rgba(161, 161, 170, 0.4)", strokeWidth: 1 }
      }
      wrapperStyle={{ outline: "none" }}
      content={<ChartTooltip formatValue={formatValue} />}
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
      <div className="h-105 w-full text-zinc-500 dark:text-zinc-400">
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
          ) : chartType === "area" ? (
            <AreaChart
              data={data}
              margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
            >
              {grid}
              {xAxis}
              {yAxis}
              {tooltip}
              {legend}
              {series.map((entry, index) => {
                const color = CHART_COLORS[index % CHART_COLORS.length];
                return (
                  <Area
                    key={entry.key}
                    type={stacked ? "linear" : "monotone"}
                    dataKey={entry.key}
                    name={entry.label}
                    stroke={color}
                    fill={color}
                    fillOpacity={stacked ? 0.35 : 0.18}
                    strokeWidth={2}
                    stackId={stacked ? "stack" : undefined}
                    dot={data.length <= 24 ? { r: 2, strokeWidth: 0 } : false}
                    activeDot={{ r: 4 }}
                  />
                );
              })}
            </AreaChart>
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
