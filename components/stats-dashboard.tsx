import type { CatalogStats } from "@/lib/catalog";
import { Card, CardDescription } from "@/components/ui/card";
import BreakdownTable from "./breakdown-table";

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
        <h2 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Catalog overview
        </h2>
        <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
          {fileName}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className="border-t-2 border-accent-500/70 dark:border-accent-400/70"
          >
            <CardDescription>{card.label}</CardDescription>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-neutral-100">
              {numberFormatter.format(card.value)}
            </p>
          </Card>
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
