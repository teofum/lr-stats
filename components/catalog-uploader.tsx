"use client";

import cn from "classnames";
import { Upload } from "lucide-react";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

interface CatalogUploaderProps {
  onFile: (file: File) => void;
  loading?: boolean;
  title?: string;
}

export default function CatalogUploader({
  onFile,
  loading = false,
  title = "Choose or drop a Lightroom catalog",
}: CatalogUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onFile(file);
    }
  }

  function handleDragEnter(event: DragEvent<HTMLButtonElement>) {
    if (!event.dataTransfer.types.includes("Files")) {
      return;
    }
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (loading) {
      return;
    }
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFile(file);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".lrcat,.sqlite,.db"
        onChange={handleChange}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-busy={loading || undefined}
        className={cn(
          "group flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-neutral-50 px-6 py-10 text-center text-neutral-700 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-neutral-800/50 dark:text-neutral-300",
          isDragging
            ? "border-accent-500 bg-accent-50 ring-2 ring-accent-500/20 dark:border-accent-400 dark:bg-accent-950/40"
            : "border-neutral-300 hover:border-accent-400 hover:bg-accent-50/40 dark:border-neutral-700 dark:hover:border-accent-500 dark:hover:bg-accent-950/30",
        )}
      >
        <span
          className={cn(
            "rounded-xl p-3 transition-colors",
            isDragging
              ? "bg-accent-600 text-white"
              : "bg-accent-100 text-accent-700 group-hover:bg-accent-200/70 dark:bg-accent-950 dark:text-accent-300 dark:group-hover:bg-accent-900/70",
          )}
        >
          {loading ? (
            <span
              className="block h-5 w-5 animate-spin rounded-full border-2 border-neutral-300 border-t-accent-600 dark:border-neutral-600 dark:border-t-accent-400"
              aria-hidden="true"
            />
          ) : (
            <Upload className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <span className="space-y-1">
          <span className="block text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {loading
              ? "Reading catalog…"
              : isDragging
                ? "Drop to load catalog"
                : title}
          </span>
          <span className="block max-w-md text-xs text-neutral-500 dark:text-neutral-400">
            {loading
              ? "Large catalogs are read into memory and can take a moment."
              : "Drop a .lrcat file from Finder, or click to browse. Loaded locally in your browser — never uploaded."}
          </span>
        </span>
      </button>
    </>
  );
}
