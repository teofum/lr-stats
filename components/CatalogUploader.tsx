"use client";

import { Upload } from "lucide-react";
import type { ChangeEvent } from "react";

interface CatalogUploaderProps {
  onFile: (file: File) => void;
  loading?: boolean;
  fileName?: string;
}

export default function CatalogUploader({
  onFile,
  loading = false,
  fileName,
}: CatalogUploaderProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onFile(file);
    }
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 rounded-lg bg-zinc-100 p-2 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          <Upload className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor="catalog-file" className="block text-sm font-medium">
            Choose a Lightroom catalog
          </label>
          {fileName && (
            <p className="mt-0.5 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {fileName}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          id="catalog-file"
          type="file"
          accept=".lrcat,.sqlite,.db"
          onChange={handleChange}
          disabled={loading}
          className="block w-full cursor-pointer rounded-lg border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-4 file:cursor-pointer file:border-0 file:border-r file:border-zinc-300 file:bg-zinc-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-zinc-900 hover:file:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:file:border-zinc-700 dark:file:bg-zinc-800 dark:file:text-zinc-100 dark:hover:file:bg-zinc-700"
        />
        {loading && (
          <span className="flex shrink-0 items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-zinc-100"
              aria-hidden="true"
            />
            Reading catalog…
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Loaded locally in your browser — the catalog is never uploaded. Large
        catalogs are read into memory and can take a moment.
      </p>
    </section>
  );
}
