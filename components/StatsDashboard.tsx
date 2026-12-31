import type { CatalogStats } from "@/lib/catalog";
import BreakdownTable from "./BreakdownTable";

const numberFormatter = new Intl.NumberFormat();

interface StatsDashboardProps {
  fileName: string;
  stats: CatalogStats;
}

export default function StatsDashboard({
  fileName,
  stats,
}: StatsDashboardProps) {
  const summaryCards = [
    { label: "Total images", value: stats.totalImages },
    { label: "Cameras", value: stats.cameras.length },
    { label: "Lenses", value: stats.lenses.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight">Catalog overview</h2>
        <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          {fileName}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
              {numberFormatter.format(card.value)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BreakdownTable
          title="Camera breakdown"
          subtitle="Images grouped by camera model from EXIF metadata"
          entries={stats.cameras}
        />
        <BreakdownTable
          title="Lens breakdown"
          subtitle="Images grouped by lens from EXIF metadata"
          entries={stats.lenses}
        />
      </div>
    </div>
  );
}
