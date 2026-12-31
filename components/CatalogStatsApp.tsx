"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { Database } from "sql.js";
import {
  loadCatalogFromFile,
  queryCatalogStats,
  type CatalogStats,
} from "@/lib/catalog";
import StatsDashboard from "./StatsDashboard";

type LoadStatus = "idle" | "loading" | "ready" | "error";

export default function CatalogStatsApp() {
  const [status, setStatus] = useState<LoadStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [stats, setStats] = useState<CatalogStats | null>(null);
  const dbRef = useRef<Database | null>(null);
  const loadIdRef = useRef(0);

  useEffect(() => {
    return () => {
      dbRef.current?.close();
    };
  }, []);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    const loadId = loadIdRef.current + 1;
    loadIdRef.current = loadId;

    dbRef.current?.close();
    dbRef.current = null;

    setStatus("loading");
    setError(null);
    setStats(null);
    setFileName(file.name);

    try {
      const db = await loadCatalogFromFile(file);
      if (loadId !== loadIdRef.current) {
        db.close();
        return;
      }
      dbRef.current = db;
      setStats(queryCatalogStats(db));
      setStatus("ready");
    } catch (err) {
      if (loadId !== loadIdRef.current) {
        return;
      }
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while reading the catalog.",
      );
    }
  }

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

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <label
          htmlFor="catalog-file"
          className="block text-sm font-medium"
        >
          Choose a Lightroom catalog
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            id="catalog-file"
            type="file"
            accept=".lrcat,.sqlite,.db"
            onChange={handleFileChange}
            disabled={status === "loading"}
            className="block w-full cursor-pointer rounded-lg border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-4 file:cursor-pointer file:border-0 file:border-r file:border-zinc-300 file:bg-zinc-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-zinc-900 hover:file:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:file:border-zinc-700 dark:file:bg-zinc-800 dark:file:text-zinc-100 dark:hover:file:bg-zinc-700"
          />
          {status === "loading" && (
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
          Large catalogs are loaded into memory; a few hundred MB can take a
          moment.
        </p>
      </section>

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
