import type { Database } from "sql.js";
import type { BreakdownEntry, CatalogStats } from "@/lib/catalog";
import { Card, CardDescription } from "@/components/ui/card";
import PresetCharts from "@/components/charts/preset-charts";
import ActivitySummary from "./activity-summary";
import AnimatedNumber from "./animated-number";
import BreakdownTable from "./breakdown-table";

const MAX_BREAKDOWN_ENTRIES = 5;
const SUMMARY_STAGGER_MS = 100;
const BREAKDOWN_START_MS = 500;
const BREAKDOWN_STAGGER_MS = 200;
const SECTIONS_START_MS = 1000;
const SECTIONS_STAGGER_MS = 200;

function limitBreakdown(entries: BreakdownEntry[]): BreakdownEntry[] {
  if (entries.length <= MAX_BREAKDOWN_ENTRIES) {
    return entries;
  }

  const topEntries = entries.slice(0, MAX_BREAKDOWN_ENTRIES - 1);
  const remainingEntries = entries.slice(MAX_BREAKDOWN_ENTRIES - 1);
  const otherCount = remainingEntries.reduce(
    (total, entry) => total + entry.count,
    0,
  );
  const otherShare = remainingEntries.reduce(
    (total, entry) => total + entry.share,
    0,
  );

  return [
    ...topEntries,
    { name: "Other", count: otherCount, share: otherShare },
  ];
}

interface StatsDashboardProps {
  db: Database;
  fileName: string;
  stats: CatalogStats;
}

export default function StatsDashboard({
  db,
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
        {summaryCards.map((card, index) => (
          <Card
            key={card.label}
            className="slide-up-entry border-t-2 border-accent-500/70 dark:border-accent-400/70"
            style={{ animationDelay: `${index * SUMMARY_STAGGER_MS}ms` }}
          >
            <CardDescription>{card.label}</CardDescription>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-neutral-100">
              <AnimatedNumber
                value={card.value}
                delay={index * SUMMARY_STAGGER_MS}
              />
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BreakdownTable
          title="Top cameras"
          subtitle="Images grouped by camera model from EXIF metadata"
          entries={limitBreakdown(stats.cameras)}
          className="slide-up-entry"
          entryDelay={BREAKDOWN_START_MS}
        />
        <BreakdownTable
          title="Top lenses"
          subtitle="Images grouped by lens from EXIF metadata"
          entries={limitBreakdown(stats.lenses)}
          className="slide-up-entry"
          entryDelay={BREAKDOWN_START_MS + BREAKDOWN_STAGGER_MS}
        />
      </div>

      <ActivitySummary
        activity={stats.activity}
        entryDelay={SECTIONS_START_MS}
      />

      <PresetCharts
        db={db}
        entryDelay={SECTIONS_START_MS + SECTIONS_STAGGER_MS}
      />
    </div>
  );
}
