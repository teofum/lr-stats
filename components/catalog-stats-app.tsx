"use client";

import { useMemo } from "react";
import { queryCatalogStats } from "@/lib/catalog";
import { useCatalogStore } from "@/stores/catalog-store";
import { Alert } from "@/components/ui/alert";
import CatalogUploader from "./catalog-uploader";
import StatsDashboard from "./stats-dashboard";

export default function CatalogStatsApp() {
  const db = useCatalogStore((state) => state.db);
  const fileName = useCatalogStore((state) => state.fileName);
  const status = useCatalogStore((state) => state.status);
  const error = useCatalogStore((state) => state.error);
  const loadCatalog = useCatalogStore((state) => state.loadCatalog);

  const stats = useMemo(() => (db ? queryCatalogStats(db) : null), [db]);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <header className="space-y-3">
        <p className="inline-flex items-center rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent-800 dark:bg-accent-950/70 dark:text-accent-300">
          Lightroom Classic
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-100">
          Catalog stats
        </h1>
        <p className="max-w-2xl text-base text-neutral-600 dark:text-neutral-400">
          Load a <code className="font-mono text-sm">.lrcat</code> file to see
          photo counts by camera and lens. Everything runs locally in your
          browser — the catalog is never uploaded.
        </p>
      </header>

      {status !== "ready" && (
        <CatalogUploader
          onFile={(file) => void loadCatalog(file)}
          loading={status === "loading"}
        />
      )}

      {status === "error" && error && <Alert>{error}</Alert>}

      {status === "ready" && db && stats && (
        <StatsDashboard db={db} fileName={fileName} stats={stats} />
      )}
    </div>
  );
}
