"use client";

import { Download } from "lucide-react";
import type { ChartData } from "@/lib/catalog";
import { downloadCsv, toCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";

interface StatsTableProps {
  chartData: ChartData;
}

function csvFilename(chartData: ChartData): string {
  const slug = `${chartData.yLabel} by ${chartData.xLabel}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `lr-stats-${slug || "table"}.csv`;
}

export default function StatsTable({ chartData }: StatsTableProps) {
  const { columns, rows } = chartData.table;

  if (rows.length === 0) {
    return (
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        No rows match this query.
      </p>
    );
  }

  function handleDownloadCsv() {
    downloadCsv(csvFilename(chartData), toCsv(columns, rows));
  }

  return (
    <div>
      <div className="max-h-130 overflow-auto rounded-lg border border-neutral-200 dark:border-neutral-700">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-neutral-100 text-xs uppercase tracking-wide text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`border-b border-neutral-200 px-3 py-2.5 font-medium dark:border-neutral-700 ${
                    column.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b border-neutral-200/70 last:border-0 dark:border-neutral-700/70"
              >
                {columns.map((column) => {
                  const value = row[column.key];
                  return (
                    <td
                      key={column.key}
                      className={`px-3 py-2 tabular-nums ${
                        column.align === "right" ? "text-right" : "text-left"
                      } ${column.key === "x" ? "font-medium" : ""}`}
                    >
                      {value === null || value === undefined ? "—" : value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex justify-end">
        <Button size="sm" onClick={handleDownloadCsv}>
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download CSV
        </Button>
      </div>
    </div>
  );
}
