import type { BreakdownEntry } from "@/lib/catalog";

const numberFormatter = new Intl.NumberFormat();

interface BreakdownTableProps {
  title: string;
  subtitle: string;
  entries: BreakdownEntry[];
}

export default function BreakdownTable({
  title,
  subtitle,
  entries,
}: BreakdownTableProps) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <header className="mb-4">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      </header>

      {entries.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          No data found in this catalog.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 text-right font-medium">Photos</th>
                <th className="w-1/3 py-2 font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const percent = entry.share * 100;
                return (
                  <tr
                    key={entry.name}
                    className="border-b border-zinc-100 last:border-0 dark:border-zinc-900"
                  >
                    <td className="py-2.5 pr-4 font-medium">{entry.name}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      {numberFormatter.format(entry.count)}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                            style={{ width: `${Math.max(percent, 0.5)}%` }}
                          />
                        </div>
                        <span className="w-12 text-right text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                          {percent.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
