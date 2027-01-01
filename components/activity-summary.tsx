"use client";

import { useMemo } from "react";
import cn from "classnames";
import { Button } from "react-aria-components";
import type { DailyPhotoCount } from "@/lib/catalog";
import { Card } from "@/components/ui/card";
import { HoverPopover } from "@/components/ui/hover-popover";

const WEEK_COUNT = 52;
const DAYS_PER_WEEK = 7;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});
const numberFormatter = new Intl.NumberFormat();

const CELL_BASE_CLASSES = "bg-neutral-200 dark:bg-neutral-800";
const CELL_OVERLAY_CLASSES = "bg-emerald-600 dark:bg-emerald-400";

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: Date): string {
  const parts = dateFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("weekday")}, ${part("month")} ${part("day")} ${part("year")}`;
}

function formatPhotoCount(count: number): string {
  return `${numberFormatter.format(count)} ${count === 1 ? "photo" : "photos"}`;
}

interface ActivityCell {
  date: Date;
  key: string;
  count: number;
}

function buildActivityCells(
  activity: DailyPhotoCount[],
  today: Date,
): ActivityCell[] {
  const countsByDate = new Map(
    activity.map((entry) => [entry.date, entry.count]),
  );
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const currentWeekStart = addDays(todayStart, -todayStart.getDay());
  const startDate = addDays(
    currentWeekStart,
    -(WEEK_COUNT - 1) * DAYS_PER_WEEK,
  );
  const cells: ActivityCell[] = [];

  for (let week = 0; week < WEEK_COUNT; week++) {
    for (let day = 0; day < DAYS_PER_WEEK; day++) {
      const date = addDays(startDate, week * DAYS_PER_WEEK + day);
      if (date > todayStart) {
        continue;
      }

      const key = formatDateKey(date);
      cells.push({
        date,
        key,
        count: countsByDate.get(key) ?? 0,
      });
    }
  }

  return cells;
}

interface ActivitySummaryProps {
  activity: DailyPhotoCount[];
  entryDelay?: number;
}

export default function ActivitySummary({
  activity,
  entryDelay = 0,
}: ActivitySummaryProps) {
  const maxCount = useMemo(
    () => activity.reduce((max, entry) => Math.max(max, entry.count), 0),
    [activity],
  );
  const cells = useMemo(
    () => buildActivityCells(activity, new Date()),
    [activity],
  );

  return (
    <section
      className="slide-in-right-entry space-y-4 pt-4"
      style={{ animationDelay: `${entryDelay}ms` }}
    >
      <h2 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
        Activity summary
      </h2>
      <Card>
        <div className="grid w-full grid-flow-col grid-cols-52 grid-rows-7 gap-0.5 sm:gap-1">
          {cells.map((cell) => {
            const overlayOpacity =
              cell.count > 0 && maxCount > 0
                ? 0.25 + 0.75 * Math.min(cell.count / maxCount, 1)
                : 0;
            const displayDate = formatDisplayDate(cell.date);
            const photoCount = formatPhotoCount(cell.count);

            return (
              <HoverPopover
                key={cell.key}
                content={
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      {displayDate}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {photoCount}
                    </p>
                  </div>
                }
              >
                <Button
                  aria-label={`${displayDate}: ${photoCount}`}
                  className={cn(
                    "relative block aspect-square w-full cursor-default overflow-hidden rounded-xs outline-none",
                    "transition-transform duration-200 ease-out hover:scale-105",
                    "focus-visible:ring-2 focus-visible:ring-accent-500",
                    CELL_BASE_CLASSES,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-0",
                      CELL_OVERLAY_CLASSES,
                    )}
                    style={{ opacity: overlayOpacity }}
                  />
                </Button>
              </HoverPopover>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
