"use client";

import { useCatalogStore } from "@/stores/catalog-store";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import CatalogUploader from "@/components/catalog-uploader";
import ChartsBuilder from "./charts-builder";

export default function ChartsPage() {
  const db = useCatalogStore((state) => state.db);
  const status = useCatalogStore((state) => state.status);
  const error = useCatalogStore((state) => state.error);
  const loadCatalog = useCatalogStore((state) => state.loadCatalog);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-100">
          Stats charts
        </h1>
        <p className="max-w-2xl text-base text-neutral-600 dark:text-neutral-400">
          Build custom charts and tables from your filtered catalog stats.
        </p>
      </header>

      {status !== "ready" && (
        <CatalogUploader
          onFile={(file) => void loadCatalog(file)}
          loading={status === "loading"}
        />
      )}

      {status === "error" && error && <Alert>{error}</Alert>}

      {status === "ready" && db ? (
        <ChartsBuilder db={db} />
      ) : status === "idle" ? (
        <EmptyState className="py-10">
          Load a Lightroom catalog above to start building stats charts.
        </EmptyState>
      ) : null}
    </div>
  );
}
