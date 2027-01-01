"use client";

import { forwardRef } from "react";
import type { ChartData } from "@/lib/catalog";
import { CardDescription, CardTitle } from "@/components/ui/card";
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
      className="w-200 bg-neutral-50 p-6 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
    >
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
    </div>
  );
});
