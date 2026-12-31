<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# lr-stats project notes

## Purpose

`lr-stats` is a browser-only Lightroom Classic catalog statistics tool. A user
selects a `.lrcat` file (SQLite), `sql.js` loads it entirely client-side, and
the app visualizes metadata stats. No catalog data leaves the browser. The
catalog schema documentation lives at `../docs/schema.md` and
`../docs/queries.md` (i.e. `lightroom/docs/`).

## Stack and dependencies

- Next.js 16 (App Router, Turbopack, TypeScript, Tailwind CSS 4, ESLint).
- `sql.js` for in-browser SQLite; `public/sql-wasm.wasm` is served locally and
  `lib/catalog/loader.ts` points `locateFile` at `/sql-wasm.wasm`.
- `zustand` 5 — centralized client state.
- `lucide-react` — icon set (`import { IconName } from "lucide-react"`).
- `radix-ui` (unified primitives package, e.g.
  `import { Dialog, Select, Popover, Tabs, Tooltip } from "radix-ui"`) —
  accessible UI primitives. Style them with Tailwind; do not introduce another
  component library unless we decide to replace this.
- `recharts` — charting library (3.x). Use it for all stats charts; keep
  chart rendering behind our own adapter so query/data shaping stays
  library-agnostic.
- Keep generated `AGENTS.md` Next.js blocks above this section intact.

## Current code structure

- `app/` — Next.js App Router entry points and global styles.
- `components/` — React UI. Currently:
  - `CatalogStatsApp.tsx`: upload/loading/error lifecycle and catalog stats.
  - `StatsDashboard.tsx`, `BreakdownTable.tsx`: presentational stats views.
- `lib/catalog/` — catalog data layer; no React and no UI:
  - `schema.ts`: Lightroom table/column constants and required tables.
  - `types.ts`: domain/result types.
  - `queries.ts`: **single centralized home for SQL** and query execution.
  - `loader.ts`: sql.js initialization, SQLite magic check, catalog loading,
    schema validation.
  - `index.ts`: public exports for the data layer.
- `public/sql-wasm.wasm` — copied from `sql.js`; keep in sync if upgrading
  `sql.js`.

Rules:
- Never put raw SQL in components or stores. All SQL goes through
  `lib/catalog/queries.ts` (and future query-compiler modules under
  `lib/catalog/`).
- UI components do not import `sql.js` or parse catalog rows directly; they
  use typed functions/types exported by `lib/catalog`.
- Catalog schema assumptions (table/column names, enum values, joins) belong in
  `lib/catalog/schema.ts` and the property registry, not in JSX.
- Use the existing Tailwind visual language (zinc surfaces, light/dark, clean
  cards/tables).

## State architecture (Zustand)

Plan for multiple stores with clear separation of concerns:

1. **`catalogStore`** (catalog data; immutable per import)
   - Single store holding the loaded catalog: filename, load status/error,
     `sql.js` `Database` handle, lightweight metadata, and reset/load actions.
   - The catalog is immutable after upload. Loading a new catalog replaces the
     whole state and closes the previous `Database`; never mutate catalog data
     in place.
   - Keep `Database` (non-serializable) out of persistence middleware. If we
     persist anything later, persist the original bytes in OPFS (or
     IndexedDB), not the live handle or JSON-serialized stats.
   - Export selectors/actions; components subscribe narrowly to avoid
     re-rendering on unrelated catalog changes.
   - Keep the lifecycle clean with `create` / `useCatalogStore`; loading logic
     can stay in `lib/catalog/loader.ts` and be called by store actions.

2. **UI / query-settings store** (added when building the stats builder)
   - Holds the four query settings (`filters`, `xAxis`, `yAxis`, `grouping`),
     view mode (chart/table), selected page, transient UI state.
   - Separate from catalog data so preferences can be persisted later with
     Zustand `persist` (localStorage) and optionally synced to URL search
     params. Resetting/replacing the catalog should validate or reset settings
     that reference unavailable properties, not throw them away blindly.
   - Keep future filter state independent from `catalogStore` so multiple pages
     can share the same immutable dataset.

Avoid a single giant store. No server/API routes for catalog data; everything
remains local in the browser.

## Stats querying architecture

### Query model (four settings)

The stats builder is a structured query UI. A query is described by:

```ts
type StatsQuery = {
  filters: FilterClause[];        // property + operator + value(s)
  xAxis: PropertyId;              // dimension for columns/headings/X axis
  yAxis: MetricId;                // aggregation, default "photo count"
  groupBy?: PropertyId | null;    // optional series/grouping dimension
};

type FilterClause = {
  property: PropertyId;
  operator: "eq" | "neq" | "in" | "notIn" | "gt" | "gte" | "lt" | "lte"
          | "between" | "contains" | "isSet" | "isNotSet";
  value: unknown;                 // scalar, array, or [min, max]
};
```

Examples this must support:
- photos by year (count)
- photos by lens for a given year (filter + group)
- photos per lens grouped by star rating (x = lens, group = rating, y = count)
- star-rating or camera/lens/export filters combined with date ranges

Y-axis should support photo count first, and be extensible to numeric
aggregations (`avg`, `min`, `max`, `sum`, `distinct`) over numeric properties
(e.g. average ISO, average focal length) without changing the UI shape.

### Property registry

Create `lib/catalog/properties.ts` as the central registry of queryable fields:
- Each property has an id, human label, category (EXIF, Lightroom, catalog,
  edits/AI), data type (`string | number | date | boolean | enum`), SQL
  expression/join, filter operators supported, axis/bucket behavior (e.g.
  `captureYear`, `captureMonth`, date ranges), and whether it can be grouped.
- Initial property families to cover:
  - **EXIF**: camera model, lens, capture year/month/day/date, ISO, aperture,
    focal length, shutter speed (remember `shutterSpeed` is APEX/log2), flash.
  - **Lightroom**: rating, pick/flag, color label, export status
    (`lastExportTimestamp > 0`), file format, dimensions, import year/date,
    edited status (`hasDevelopAdjustmentsEx = 1`), virtual copy flag.
  - **Catalog organization**: keywords and collections (many-to-many; use
    `EXISTS`/dedicated joins carefully and document fan-out behavior),
    collections membership, stacks.
  - **Edits / AI**: has masks / AI masks, AI Denoise filter, retouch/removal,
    Lens Blur, Point Color, HDR edit mode, grayscale, process version, history
    event flags/ counts. Use the findings in `../docs/schema.md` (e.g. denoise
    filter title, `RetouchAreas`, `hasMasks` vs text lag).
- Derived/bucketed properties (e.g. focal length ranges, aperture stops, ISO
  buckets) belong in the registry as SQL expressions, not as user-supplied SQL.

### Query compilation and execution

- Add `lib/catalog/query-builder.ts` (or keep the compiler in
  `lib/catalog/`) that compiles a typed `StatsQuery` into safe SQL:
  - Base dataset is `Adobe_images` with 1:1 joins (`AgLibraryFile`/folder for
    paths, EXIF, `AgLibraryImageAttributes`, DNG/color profile, develop
    settings). Never let UI strings become SQL identifiers.
  - Validate every property/metric/operator against the property registry.
    Interpolate only whitelisted identifiers/SQL expressions from the registry;
    bind user values as SQL parameters where sql.js supports them (or use a
    strict escaping helper for values).
  - Handle to-many dimensions (keywords/collections) deliberately: use
    `EXISTS` for filters so photo counts stay correct, and define whether
    grouping by a to-many property counts a photo once per value or uses a
    primary value. Keep behavior documented.
  - Produce a normalized, serializable result shape that both table and chart
    adapters consume, e.g. long rows `{ x, group?, value }` plus axis/series
    metadata. Do not couple query results to one chart library.
- Keep all SQL strings centralized in the data layer; UI dispatches a
  `StatsQuery` and renders a `StatsResult`.
- Performance: stats results are aggregated/small. Query planning should avoid
  pulling 28k full rows into React; aggregation happens in SQLite. Avoid
  recompiling/rerunning unchanged queries; memoize by query spec.

## UI / stats builder plan

- Use Radix primitives for selects/multi-selects, popovers, dialogs, tabs,
  dropdowns, tooltips, switch/checkbox, slider, etc.; use `lucide-react` icons
  consistently (small, `aria-hidden` when decorative).
- Separate concerns:
  - `components/stats/` (or feature folder): filter builder, property
    selectors, query controls, result table, chart adapter, empty/loading/error
    states.
  - Query logic/compilation stays in `lib/catalog/`; UI only maps controls to
    the typed query spec and dispatches store actions.
- Table first: render the grouped result as a pivot/crosstab table (x-axis
  columns/headings, y-axis metric values, grouping as series/columns) and
  offer chart view from the same result.
- Filters: add/remove clauses, property-aware operators/inputs, date range,
  star rating, export status, camera/lens etc. Keep filters easy to combine.
- Accessibility: Radix handles focus/ARIA; keep labels, keyboard navigation,
  table headers, and color-independent legends/chart labels.

## Charting: Recharts

We use **Recharts 3.x** for charts. Stats are pre-aggregated (tens to a few
hundred categories/series), which is a good fit for Recharts' responsive React
components: `ResponsiveContainer`, `BarChart`/`LineChart`, `CartesianGrid`,
`XAxis`/`YAxis`, `Tooltip`, `Legend`, and `Bar`/`Line` series styled with
Tailwind-compatible colors. Keep it client-only (`"use client"` chart module)
and render it through our own adapter component that takes the normalized
chart data produced by `lib/catalog/chart-data.ts`. Do not put SQL or query
logic inside chart components.

## Future persistence ideas

- `catalogStore` is non-persisted (live `Database`). For quick reloads later,
  save uploaded catalog bytes to OPFS/IndexedDB and re-open with sql.js,
  showing filename/size and an option to clear.
- UI/query-settings store can use Zustand `persist` (localStorage) for filters
  and chart config; consider URL params for shareable views. Catalog content
  itself should never be sent to a server.

## Implementation phases (proposal)

1. **Foundations (done)**: Next app, `sql.js` loader, basic stats, deps
   (`zustand`, `lucide-react`, `radix-ui`), architecture docs.
2. **Catalog store**: move load/status/error/database lifecycle into
   `catalogStore`; keep current upload + overview UI working; expose reusable
   selectors and `loadCatalog`/`resetCatalog` actions.
3. **Query core**: define `PropertyId`/registry, `StatsQuery`/`FilterClause`
   types, SQL query compiler + executor, result normalization, and property
   coverage for core EXIF/Lightroom fields. Verify queries against the real
   catalog in `../catalog/Catalog.lrcat`.
4. **Stats builder UI**: query-settings store, Radix filter/axis/group controls,
   table/pivot result rendering, catalog-required empty states and errors.
5. **Charts**: add chosen chart library, adapt normalized results into
   bar/line charts, responsive/tooltips/legend/colors, chart-table toggle.
6. **Expansion**: more properties (keywords/collections/edit/AI), other pages
   sharing the catalog store, derived/bucketed stats, persistence/export, and
   targeted tests around query compilation and schema joins.

## Open decisions to confirm

- Exact y-axis semantics: count-only first, or include numeric aggregations
  (avg/min/max/sum) in the first query implementation.
- Default date bucketing (year vs month/day) and how filters should treat
  missing EXIF values (`Unknown`).
- Whether query settings should persist to localStorage/URL from day one.
- Whether stats builder replaces the current overview page or becomes a second
  page/nav entry (keeps catalog upload shared via the catalog store).
