# LR Stats

[lr-stats.vercel.app](https://lr-stats.vercel.app)

<img width="2472" height="2376" alt="image" src="https://github.com/user-attachments/assets/a3d6f46a-6722-435e-ad60-da7a76b1dbd1" />

A web app for viewing statistics from a Lightroom Classic catalog. It loads a
`.lrcat` file in the browser using `sql.js` and displays metadata charts and
tables. Catalog files are processed locally and are not uploaded anywhere.

### Developer note/LLM disclaimer

This app was a quick experiment and written entirely by an AI coding agent; from reverse engineering the SQL schema of Lightroom catalogs to actually building the app itself. So if you go looking in the code fair warning, here be slop. I barely looked at it myself. This disclaimer and the screenshot above are the full extent of my direct involvement in this little project, beyond prodding the model to arrive at a working app, testing the functionality and pestering the clanker until the ui looked reasonably nice.

In case you're wondering, this was built with OpenCode running DeepSeek Flash, a total token cost of $1.75, and about a day's worth of poking the LLM. Not bad for like, half the price of a burger.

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
