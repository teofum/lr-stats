import type { ChartData } from "@/lib/catalog";

interface StatsTableProps {
  chartData: ChartData;
}

export default function StatsTable({ chartData }: StatsTableProps) {
  const { columns, rows } = chartData.table;

  if (rows.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        No rows match this query.
      </p>
    );
  }

  return (
    <div className="max-h-[520px] overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`border-b border-zinc-200 px-3 py-2.5 font-medium dark:border-zinc-800 ${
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
              className="border-b border-zinc-100 last:border-0 dark:border-zinc-900"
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
