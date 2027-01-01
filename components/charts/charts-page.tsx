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
        <p className="inline-flex items-center rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-accent-800 dark:bg-accent-950/70 dark:text-accent-300">
          Lightroom Classic
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-100">
          Stats charts
        </h1>
        <p className="max-w-2xl text-base text-neutral-600 dark:text-neutral-400">
          Build flexible stats views from your catalog: filter photos, pick an X
          and Y axis, optionally group by another property, and switch between
          chart and table views.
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
