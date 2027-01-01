"use client";

import { useRef, useState } from "react";
import { toBlob } from "html-to-image";
import { Download } from "lucide-react";
import type { ChartData } from "@/lib/catalog";
import { downloadBlob } from "@/lib/download";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ChartExportCard } from "./chart-export-card";

interface ChartPngExportProps {
  chartData: ChartData;
  title: string;
  subtitle: string;
}

function pngFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `lr-stats-${slug || "chart"}.png`;
}

export default function ChartPngExport({
  chartData,
  title,
  subtitle,
}: ChartPngExportProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    const node = cardRef.current;
    if (!node || saving) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await document.fonts.ready;
      const blob = await toBlob(node, {
        backgroundColor: getComputedStyle(node).backgroundColor,
        pixelRatio: 2,
        waitForFonts: true,
      });
      if (!blob) {
        throw new Error("Image encoding returned no data.");
      }
      downloadBlob(pngFilename(title), blob);
    } catch (err) {
      console.error(err);
      setError("Could not save the chart as an image.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div
        className="pointer-events-none fixed -left-1 top-0 -translate-x-full select-none"
        aria-hidden="true"
      >
        <ChartExportCard
          ref={cardRef}
          chartData={chartData}
          title={title}
          subtitle={subtitle}
        />
      </div>
      <div className="mt-3 flex justify-end">
        <Button
          className="min-w-34"
          onClick={() => void handleSave()}
          disabled={saving}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save as PNG"}
        </Button>
      </div>
      {error && <Alert className="mt-2">{error}</Alert>}
    </>
  );
}
