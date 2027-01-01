"use client";

import { forwardRef } from "react";
import type { ChartData } from "@/lib/catalog";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import StatsChart from "./stats-chart";

interface ChartExportCardProps {
  chartData: ChartData;
  title: string;
  subtitle: string;
}

export const ChartExportCard = forwardRef<
  HTMLDivElement,
  ChartExportCardProps
>(function ChartExportCard({ chartData, title, subtitle }, ref) {
  return (
    <div
      ref={ref}
      className="w-fit bg-accent-50 bg-linear-to-br from-accent-100 via-neutral-50 to-accent-50 p-6 dark:bg-accent-950 dark:from-accent-950 dark:via-neutral-900 dark:to-accent-900"
    >
      <Card className="w-200">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <div className="mt-4">
          <StatsChart chartData={chartData} animated={false} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <span>lr-stats.vercel.app</span>
          <span>github.com/teofum/lr-stats</span>
        </div>
      </Card>
    </div>
  );
});
