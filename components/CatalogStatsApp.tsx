"use client";

import { useMemo } from "react";
import { queryCatalogStats } from "@/lib/catalog";
import { useCatalogStore } from "@/stores/catalog-store";
import CatalogUploader from "./CatalogUploader";
import StatsDashboard from "./StatsDashboard";

export default function CatalogStatsApp() {
  const db = useCatalogStore((state) => state.db);
  const fileName = useCatalogStore((state) => state.fileName);
  const status = useCatalogStore((state) => state.status);
  const error = useCatalogStore((state) => state.error);
  const loadCatalog = useCatalogStore((state) => state.loadCatalog);

  const stats = useMemo(() => (db ? queryCatalogStats(db) : null), [db]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12 sm:px-10">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Lightroom Classic
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Catalog stats
        </h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          Load a <code className="font-mono text-sm">.lrcat</code> file to see
          photo counts by camera and lens. Everything runs locally in your
          browser — the catalog is never uploaded.
        </p>
      </header>

      <CatalogUploader
        onFile={(file) => void loadCatalog(file)}
        loading={status === "loading"}
        fileName={status === "idle" ? undefined : fileName}
      />

      {status === "error" && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {status === "ready" && stats && (
        <StatsDashboard fileName={fileName} stats={stats} />
      )}
    </div>
  );
}
