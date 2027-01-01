# LR Stats

Live website: [lr-stats.vercel.app](https://lr-stats.vercel.app)

A web app for viewing statistics from a Lightroom Classic catalog. It loads a
`.lrcat` file in the browser using `sql.js` and displays metadata charts and
tables. Catalog files are processed locally and are not uploaded anywhere.

## Building

Requires [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To build and run a production build:

```bash
pnpm build
pnpm start
```

### LAN development

The dev server allows connections from non-internal IPv4 addresses. To allow
additional origins, set a comma-separated list in `ALLOWED_DEV_ORIGINS`:

```bash
ALLOWED_DEV_ORIGINS=http://192.168.1.10:3000 pnpm dev
```

## Usage

1. Open the app and drop in a `.lrcat` file (or click to browse).
2. Visit **Dashboard** for an overview of your catalog.
3. Visit **Charts** to build a stats query: choose the X axis dimension, the
   metric, an optional group-by, filters, and display options.
4. Switch between the chart and table views, and export charts or data when
   needed.

## Privacy

All catalog processing happens in the browser. The catalog file is stored
locally in OPFS so it can be reopened on reload, and chart/filter settings are
saved in `localStorage`.

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack)
- [React](https://react.dev/) 19 and TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4
- [sql.js](https://sql.js.org/) for in-browser SQLite
- [Zustand](https://zustand.docs.pmnd.rs/) for state management
- [React Aria Components](https://react-spectrum.adobe.com/react-aria/) for accessible UI primitives
- [Recharts](https://recharts.org/) for charting

## Project structure

- `app/` — Next.js App Router pages (`/` dashboard, `/charts` query builder).
- `components/` — UI components, including `components/ui` primitives and
  `components/charts` chart builder/visualization components.
- `lib/catalog/` — catalog loading, schema constants, query compilation and
  execution, property registry, and chart data shaping.
- `stores/` — Zustand stores for catalog state (OPFS-persisted) and query
  settings (localStorage-persisted).
- `public/sql-wasm.wasm` — local SQLite WebAssembly binary used by `sql.js`.

## Documentation

- [`AGENTS.md`](AGENTS.md) — detailed project architecture and development
  conventions.

## Roadmap

- Keywords and collections support (to-many properties)
- More EXIF/edit properties and metrics
- Multiple saved queries/filter sets in the UI
- More post-query result transforms and chart polish
