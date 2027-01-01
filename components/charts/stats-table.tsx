import type { ChartData } from "@/lib/catalog";

interface StatsTableProps {
  chartData: ChartData;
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

  return (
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
  );
}
