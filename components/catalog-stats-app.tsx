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
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-100">
          Catalog stats
        </h1>
        <p className="max-w-2xl text-base text-neutral-600 dark:text-neutral-400">
          Explore your catalog&apos;s activity, gear, and photo stats — all
          local.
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
