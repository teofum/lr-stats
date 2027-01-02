import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ExternalLink } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import SiteHeader from "@/components/site-header";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LR Stats — Lightroom Catalog Stats",
  description: "Explore Lightroom Classic catalog statistics locally in your browser.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-10 sm:px-10">
          {children}
        </main>
        <footer className="border-t border-neutral-200/70 dark:border-neutral-800">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-6 py-4 text-xs text-neutral-500 sm:px-10 dark:text-neutral-400">
            <span>LR Stats</span>
            <a
              href="https://github.com/teofum/lr-stats"
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center gap-1.5 rounded-md font-medium text-neutral-600 transition-colors hover:text-accent-700 dark:text-neutral-300 dark:hover:text-accent-300"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View on GitHub
            </a>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
