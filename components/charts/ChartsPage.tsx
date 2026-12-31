"use client";

import { useCatalogStore } from "@/stores/catalog-store";
import CatalogUploader from "@/components/CatalogUploader";
import ChartsBuilder from "./ChartsBuilder";

export default function ChartsPage() {
  const db = useCatalogStore((state) => state.db);
  const fileName = useCatalogStore((state) => state.fileName);
  const status = useCatalogStore((state) => state.status);
  const error = useCatalogStore((state) => state.error);
  const loadCatalog = useCatalogStore((state) => state.loadCatalog);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10 sm:px-10">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
          Lightroom Classic
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Stats charts
        </h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          Build flexible stats views from your catalog: filter photos, pick an X
          and Y axis, optionally group by another property, and switch between
          chart and table views.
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

      {status === "ready" && db ? (
        <ChartsBuilder db={db} />
      ) : (
        <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          Load a Lightroom catalog above to start building stats charts.
        </p>
      )}
    </div>
  );
}
