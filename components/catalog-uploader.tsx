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
          "group flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-white px-6 py-10 text-center shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-950",
          isDragging
            ? "border-zinc-900 bg-zinc-50 ring-2 ring-zinc-900/10 dark:border-zinc-100 dark:bg-zinc-900"
            : "border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-zinc-600 dark:hover:bg-zinc-900/60",
        )}
      >
        <span
          className={cn(
            "rounded-xl p-3 transition-colors",
            isDragging
              ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-700 group-hover:bg-zinc-200/70 dark:bg-zinc-900 dark:text-zinc-300 dark:group-hover:bg-zinc-800",
          )}
        >
          {loading ? (
            <span
              className="block h-5 w-5 animate-spin rounded-full border-2 border-zinc-400 border-t-zinc-900 dark:border-zinc-600 dark:border-t-zinc-100"
              aria-hidden="true"
            />
          ) : (
            <Upload className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <span className="space-y-1">
          <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {loading
              ? "Reading catalog…"
              : isDragging
                ? "Drop to load catalog"
                : title}
          </span>
          <span className="block max-w-md text-xs text-zinc-500 dark:text-zinc-400">
            {loading
              ? "Large catalogs are read into memory and can take a moment."
              : "Drop a .lrcat file from Finder, or click to browse. Loaded locally in your browser — never uploaded."}
          </span>
        </span>
      </button>
    </>
  );
}
