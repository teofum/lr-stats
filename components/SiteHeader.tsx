"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, Database, LayoutDashboard } from "lucide-react";
import { useCatalogStore } from "@/stores/catalog-store";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/charts", label: "Charts", icon: ChartColumn },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const fileName = useCatalogStore((state) => state.fileName);
  const status = useCatalogStore((state) => state.status);

  return (
    <header className="border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3 sm:px-10">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight"
          >
            <ChartColumn className="h-5 w-5" aria-hidden="true" />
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
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {status !== "idle" && fileName && (
          <div
            className="flex min-w-0 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
            title={fileName}
          >
            <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="max-w-56 truncate font-mono">{fileName}</span>
          </div>
        )}
      </div>
    </header>
  );
}
