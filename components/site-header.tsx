"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartColumn,
  ChevronDown,
  Database,
  LayoutDashboard,
  Trash2,
} from "lucide-react";
import {
  hydrateCatalogStore,
  useCatalogStore,
} from "@/stores/catalog-store";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import CatalogUploader from "./catalog-uploader";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/charts", label: "Charts", icon: ChartColumn },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const fileName = useCatalogStore((state) => state.fileName);
  const status = useCatalogStore((state) => state.status);
  const loadCatalog = useCatalogStore((state) => state.loadCatalog);
  const resetCatalog = useCatalogStore((state) => state.resetCatalog);
  const [uploaderOpen, setUploaderOpen] = useState(false);

  useEffect(() => {
    void hydrateCatalogStore();
  }, []);

  return (
    <header className="border-b border-neutral-200/70 bg-background/85 backdrop-blur dark:border-neutral-800">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3 sm:px-10">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100"
          >
            <ChartColumn
              className="h-5 w-5 text-accent-600 dark:text-accent-400"
              aria-hidden="true"
            />
            LR Stats
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cnNav(active)}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {status !== "idle" && fileName && (
          <Popover
            open={uploaderOpen}
            onOpenChange={setUploaderOpen}
            align="end"
            sideOffset={8}
            collisionPadding={24}
            className="w-96 max-w-[calc(100vw-3rem)]"
            trigger={
              <button
                type="button"
                data-variant="secondary"
                className="button-base flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-full px-3 text-xs font-medium"
                title={fileName}
                aria-label={`Loaded catalog: ${fileName}. Change catalog.`}
              >
                <Database
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="max-w-56 truncate font-mono">{fileName}</span>
                <ChevronDown
                  className="h-3.5 w-3.5 shrink-0 text-neutral-400"
                  aria-hidden="true"
                />
              </button>
            }
          >
            <CatalogUploader
              title="Replace catalog"
              onFile={(file) => {
                setUploaderOpen(false);
                void loadCatalog(file);
              }}
              loading={status === "loading"}
            />
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full"
              onClick={() => {
                resetCatalog();
                setUploaderOpen(false);
              }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove catalog
            </Button>
          </Popover>
        )}
      </div>
    </header>
  );
}

function cnNav(active: boolean): string {
  return `flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
    active
      ? "bg-accent-50 text-accent-900 dark:bg-accent-950/70 dark:text-accent-200"
      : "text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
  }`;
}
