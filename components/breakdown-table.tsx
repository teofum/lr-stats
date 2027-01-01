import type { BreakdownEntry } from "@/lib/catalog";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

const numberFormatter = new Intl.NumberFormat();
const ROW_STAGGER_MS = 100;

interface BreakdownTableProps {
  title: string;
  subtitle: string;
  entries: BreakdownEntry[];
  className?: string;
  entryDelay?: number;
}

export default function BreakdownTable({
  title,
  subtitle,
  entries,
  className,
  entryDelay = 0,
}: BreakdownTableProps) {
  return (
    <Card className={className} style={{ animationDelay: `${entryDelay}ms` }}>
      <header className="mb-4">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </header>

      {entries.length === 0 ? (
        <CardDescription>No data found in this catalog.</CardDescription>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 text-right font-medium">Photos</th>
                <th className="w-1/3 py-2 font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, index) => {
                const percent = entry.share * 100;
                const rowDelay = entryDelay + index * ROW_STAGGER_MS;
                return (
                  <tr
                    key={entry.name}
                    className="slide-in-right-entry border-b border-neutral-200/70 last:border-0 dark:border-neutral-700/70"
                    style={{ animationDelay: `${rowDelay}ms` }}
                  >
                    <td className="py-2.5 pr-4 font-medium">{entry.name}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">
                      {numberFormatter.format(entry.count)}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-3">
                        <div className="track-inset h-2 flex-1 overflow-hidden rounded-full">
                          <div
                            className="slider-fill share-bar-grow h-full rounded-full"
                            style={{
                              width: `${Math.max(percent, 0.5)}%`,
                              animationDelay: `${rowDelay}ms`,
                            }}
                          />
                        </div>
                        <span className="w-12 text-right text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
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
    </Card>
  );
}
