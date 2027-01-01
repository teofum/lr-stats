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
- `react-aria-components` + `@internationalized/date` — accessible UI
  primitives (including the date-range picker). Style them with Tailwind; do
  not introduce another component library unless we decide to replace this.
- `recharts` — charting library (3.x). Use it for all stats charts; keep
  chart rendering behind our own adapter so query/data shaping stays
  library-agnostic.
- `classnames` (`import cn from "classnames"`) — conditional/merged class
  names in UI components, matching the reference repos' style.
- Keep generated `AGENTS.md` Next.js blocks above this section intact.

## Current code structure

- `app/` — Next.js App Router entry points:
  - `page.tsx` — main dashboard (catalog upload + overview stats).
  - `charts/page.tsx` — stats query/chart builder page.
  - `layout.tsx` — fonts, metadata, shared `SiteHeader` navigation, and the
    global page container (`max-w-6xl`, `px-6 py-10 sm:px-10`, background).
    Pages provide only their content, not their own max-width/padding wrappers
    (matching the header's `max-w-6xl` + `px-6 sm:px-10`).
- `components/` — React UI:
  - `site-header.tsx` — nav between Dashboard/Charts + loaded catalog badge
    (opens a React Aria Popover containing `CatalogUploader` to replace the catalog).
  - `catalog-uploader.tsx` — reusable catalog upload dropzone/button (hidden
    file input, click or drag-and-drop) used on empty pages and in the nav
    catalog-badge popover for replacing the current catalog.
  - `catalog-stats-app.tsx`, `stats-dashboard.tsx`, `breakdown-table.tsx` —
    dashboard overview using the catalog store.
  - `ui/` — reusable generic UI components built on Tailwind + React Aria:
    `Button`, `Input`, `Card`/`CardTitle`/`CardDescription`, `Alert`,
    `EmptyState`, `Select`/`SelectItem`, `Switch`, `ToggleButton`,
    `ToggleGroup`/`ToggleItem`, `Tabs`/`TabsList`/`TabsTrigger`/`TabsContent`,
    `Popover`, `DropdownMenu`/`DropdownMenuItem`, `Tooltip`,
    `IconButtonWithTooltip`, `RangeSlider`, `Collapsible`, `DateRangePicker`,
    `NumberInput`, `SectionHeading`.
  - `charts/charts-page.tsx`, `charts-builder.tsx`, `filter-row.tsx`,
    `star-rating-filter.tsx`, `year-date-filter.tsx`,
    `export-status-filter.tsx`, `color-label-filter.tsx`, `metadata-filters.tsx`,
    `camera-lens-filter.tsx`, `exif-range-filter.tsx`, `stats-chart.tsx`,
    `stats-table.tsx` — common + metadata + custom query filters, chart
    display options, Recharts chart/table display. Camera/lens
    multi-select listboxes and numeric EXIF sliders sit in a default-closed
    `Metadata` `Collapsible` below the common filter row in a 3-column grid.
    Camera/lens listbox options show counts recomputed with all other active
    filters applied and sorted descending by count (name tie-break); zero-count
    unselected rows are dimmed. Counts are debounced 250ms on filter changes,
    computed only while Metadata is open, and flushed immediately when a range
    slider is released (`onValueCommit`). The Metadata heading has a small Clear
    button that removes camera/lens + numeric EXIF filters and remounts the
    metadata controls so sliders return to full range.
  - `charts/` common filter controls map to fixed filter clause IDs
    (`common-rating`, `common-date`, `common-export`, `common-color-label` in
    `lib/catalog/common-filters.ts`) so they live in the normal `FilterSet` but
    are hidden from the custom filter row list. Row order is star rating,
    export status, color label, year/date (variable-width control last), then
    the right-aligned "Add filters..." `DropdownMenu` button. The dropdown
    lists the custom filter properties and creates the new filter with the
    selected property. Star rating supports `>= /= / <=` and
    click-again-to-unrated (0); year/date toggles `none | year | date` (React Aria
    range slider bounded by data min/max year, or date-range picker
    storing `captureDate between [start, end]`); export status uses a multi-select ToggleGroup
    with icon tooltips where both off or both on means filter off; color label
    toggles Red/Yellow/Green/Blue/Purple/Unlabeled with colored Circle icons,
    where empty/all-selected means off. Icon ToggleItems use the square
    `size="icon"` variant; text ones keep default padding. Custom filter rows
    are only shown when present, under a "Custom filters" `SectionHeading` with
    a small Clear button that removes all custom filters; rows have no nested
    card. Custom filter property options exclude capture year/year-month/date,
    camera, lens, star rating, color label, exported, focal length, aperture,
    shutter speed, and ISO (file format remains selectable).
- `stores/` — Zustand client stores:
  - `catalog-store.ts` — immutable loaded catalog (`db`, filename, load
    status/error, `loadCatalog`/`resetCatalog`). Persisted via Zustand
    `persist` to OPFS (`stores/storage/opfs-storage.ts`): catalog bytes are
    stored as an OPFS binary file with small JSON metadata and re-opened with
    sql.js on reload.
  - `query-store.ts` — filter sets, queries, active query, and mutations;
    persisted to localStorage via Zustand `persist`.
  - `storage/opfs-storage.ts` — custom Zustand `PersistStorage` using OPFS
    for binary state payloads (serialized operations, metadata-only updates).
- `lib/catalog/` — catalog data/query layer; no React and no UI:
  - `schema.ts` — Lightroom table constants and required tables.
  - `types.ts` — dashboard/domain result types.
  - `queries.ts` — dashboard SQL + schema validation.
  - `loader.ts` — sql.js initialization, SQLite magic check, catalog loading,
    schema validation.
  - `query-types.ts` — `FilterClause`, `FilterSet`, `StatsQuery`, `QueryPlan`,
    raw result and chart data types.
  - `properties.ts` — central property/metric/join registry + formatting,
    operators, safe join SQL helper.
  - `query-builder.ts` — pure `compileStatsQuery(query, filterSet)` entry point
    producing safe SQL plan + reshape metadata; also
    `compilePropertyCounts(propertyId, filterSet)` for per-option counts with
    filters on that property excluded (camera/lens counts).
  - `engine.ts` — `executeSql` / `executeQueryPlan` against sql.js.
  - `result-filters.ts` — generic post-query category filters (`minResults`,
    `topN`); applyResultFilters pipeline for adding more transforms later.
  - `chart-data.ts` — `buildChartData(results, plan)` normalizes raw rows into
    Recharts-ready data + pivot table data + series/axis metadata; applies
    post-query result filters and optional percentage normalization.
  - `facets.ts` — `queryPropertyOptions` for static/dynamic filter dropdown
    values, `queryPropertyRange` for numeric min/max bounds (used by the year
    range filter), and `queryPropertyCounts` for grouped photo counts per
    property option with all other active filters applied, all from
    whitelisted property expressions.
  - `common-filters.ts` — fixed IDs and detection for common/metadata filter
    clauses (`rating`, `date`, `export`, `camera`, `lens`, numeric EXIF).
  - `stop-scales.ts` — conversions for numeric EXIF sliders: focal length is
    a linear integer-mm slider (bounds floored/ceiled to integer mm); aperture
    uses the explicit conventional f/1–f/22
    ladder (display truncated 2 decimals below f/1 and integer above f/22)
    and converts to/from the catalog's stored EXIF APEX `ApertureValue =
    2*log2(f-number)`; shutter speed uses the conventional photographic
    denominator ladder (displayed as `1/x` at 1/2s and faster, `Xs` slower,
    stored/queried as APEX `log2(1/seconds)`); ISO uses conventional
    25–102400 values with true fallback outside that range. Bounds are
    floored down / ceiled up to third stops and converted to query values.
  - `index.ts` — public exports for the data layer.
- `public/sql-wasm.wasm` — copied from `sql.js`; keep in sync if upgrading
  `sql.js`.
- `next.config.ts` — enables Tailwind/Turbopack config and sets
  `allowedDevOrigins` from this host's non-internal IPv4 addresses (plus any
  comma-separated `ALLOWED_DEV_ORIGINS` env var). Required so LAN clients can
  load Next.js dev assets/HMR; without it Next dev blocks `/_next/hmr` for LAN
  origins and the app does not hydrate.

Rules:
- Never put raw SQL in components or stores. All SQL is generated in
  `lib/catalog/` (`queries.ts`, `query-builder.ts`, `facets.ts`).
- UI components do not import `sql.js` or parse catalog rows directly; they
  use typed functions/types exported by `lib/catalog` (or the stores).
- Catalog schema assumptions (table/column names, enum values, joins) belong in
  `lib/catalog/schema.ts` and the property registry, not in JSX.
- Use the existing Tailwind visual language (neutral surfaces, accent
  highlights, light/dark, clean cards/tables) adapted from the React Aria demo
  components.
- Use React Aria Components (`react-aria-components`) for accessible controls
  and `lucide-react` icons; avoid hand-rolled inaccessible widgets. Generic UI
  elements must use `components/ui`; see the next section.

## UI components and React Aria conventions

### General rules

- **Tailwind CSS: no arbitrary values.** Never use arbitrary value classes
  (Tailwind utilities with square brackets around raw CSS values) for colors,
  sizes, spacing, or typography. Bracket utilities are only acceptable for
  `data-` state/attribute selectors (the existing `data-[selected]` /
  `data-[focused]` / `data-[disabled]` style variants) and cases where Tailwind
  has no standard utility for the property/expression (e.g.
  `max-w-[calc(100vw-3rem)]`). For CSS variables, prefer Tailwind v4's
  shorthand (e.g. `w-(--trigger-width)`) over old bracketed `var()` syntax.
  - **Colors are strict:** only theme colors (`neutral-*`, `accent-*`,
    `red-*`, `amber-*`, etc.) — never put hex codes or `rgb()` values in a
    bracket utility. `accent-*` is the theme accent ramp alias defined in
    `app/globals.css` (currently aliased to Tailwind `slate-*`); use it for
    primary actions, selected states, focus rings, charts, and highlights so
    the whole UI can be re-themed by changing one mapping. Use `neutral-*` for
    surfaces, borders, and text.
  - **Sizes are strict:** use the Tailwind v4 spacing scale in `0.25` increments
    (`h-4`, `w-34` = `8.5rem`, `h-105` = `420px`, `max-h-130` = `520px`,
    `translate-x-4.5` = `18px`). Prefer `0.5` increments above `1.5`; smaller
    pixel-level adjustments are fine when needed for alignment (e.g. borders).
    Never put raw pixel/rem lengths in bracket utilities for height, max-height,
    or width — use the spacing scale. Use standard `grid-cols-<n>` +
    `col-span-<n>` or flex utilities (`flex-1`, `w-32`, etc.) instead of
    arbitrary bracket `grid-cols` templates.
  - **Radii:** the React Aria demo-inspired style uses `rounded-lg` for
    buttons, inputs, selects, and trigger panels; `rounded-xl` for cards,
    popovers, and listbox containers; `rounded-full` for circular icon
    buttons, switches, avatars, and calendar cells. Keep nested corners
    concentric: a `p-1` (4px) + 1px inset-border listbox (`rounded-xl`, 12px)
    uses `rounded-[7px]` for its inner items (12 - 4 - 1 = 7).
  - **Typography is doubly strict:** text sizes must only use the standard scale
    (`text-xs`, `text-sm`, `text-base`, `text-lg`, ...). Never put a raw font
    size in a bracket text utility; if existing text is off-scale, snap it to
    the closest standard size (`text-xs` for 11px).
  - **Fonts:** `Geist` (via `next/font` `--font-geist-sans`) is the default sans
    font and `Geist Mono` (`--font-geist-mono`) is the default mono font. Do not
    override `body` with system fonts like Arial; the theme maps `--font-sans`
    and `--font-mono` to the Geist variables.
- **File naming:** all `.ts`/`.tsx` filenames are lowercase kebab-case (e.g.
  `filter-row.tsx`, `toggle-group.tsx`). React component exports stay
  PascalCase (`FilterRow`, `ToggleGroup`).
- Generic UI elements (buttons, inputs, cards, selects, switches, toggles,
  tabs, alerts, empty states, etc.) always go through `components/ui`. Do not
  re-inline their Tailwind class strings in feature components.
- Reuse an existing `components/ui` component where it reasonably fits. Prefer
  passing `className` or small props over duplicating markup.
- Emphasis on **reasonable**: do not keep adding modes/booleans/data props to
  one generic component until it becomes a god component. If a component
  starts handling unrelated layouts/behaviors, split it into focused
  components or extract the shared base styles/primitive into a smaller base
  component.
- Follow the style of the reference repos (`teofum/fumagalli.ar`
  `src/components/ui` and `teofum/node_thing` `src/ui`):
  - Small, focused components in `components/ui`; kebab-case filenames with
    PascalCase component exports (`button.tsx` -> `Button`, `select.tsx` ->
    `Select`, `toggle-group.tsx` -> `ToggleGroup`/`ToggleItem`).
  - Use `cn` from `classnames` to merge base + conditional + caller classes.
  - Forward refs (`forwardRef`) and pass through/rest props where sensible;
    accept `className` overrides and merge them last.
  - Prefer simple variant/size style maps/helpers (e.g.
    `buttonClassName({ variant, size }, className)`) over sprawling ad-hoc
    class concatenation; keep variants limited to what is actually used.
  - Wrap React Aria primitives with Tailwind styling, but keep the React Aria
    structure/behavior (keyboard/focus/ARIA) intact. Style state with React
    Aria's `data-[selected]`, `data-[focused]`, `data-[expanded]`,
    `data-[open]`, `data-[disabled]`, etc. selectors (or render-prop
    `className`/children when composed state is needed).
- Use `lucide-react` icons consistently; decorative icons get
  `aria-hidden="true"`, icon-only buttons need an `aria-label`.
- Segmented/toggle groups use `ToggleGroup`/`ToggleItem` backed by
  `button-base` (connected buttons with shared borders and rounded outer ends);
  keep new toggle buttons on that component rather than recreating the group
  chrome. Toggle-group items scale only their inner content on press (the
  button itself stays put), matching the React Aria demo. Icon-only `Button`
  controls are circular (`size="icon"`).

### Styling, theme, and custom utilities

The visual language is adapted from the React Aria vanilla CSS demo components
into Tailwind. Keep the core of that theme in `app/globals.css`:

- **Accent alias:** `@theme inline` maps `--color-accent-50..950` to a Tailwind
  color ramp (currently `slate`). Change that mapping to re-theme the app; use
  `accent-*` classes for theme accents and `neutral-*` for neutral surfaces.
- **Shared custom utilities:** prefer these over repeating long class strings:
  - `button-base` — raised/glossy button surface with `data-variant`
    (`primary`/`secondary`/`quiet`), `data-selected`, `data-disabled`,
    `data-pressed`, and `data-focus-visible` states. Controls wrap it with
    `Button`/`ToggleButton`/`ToggleItem` and set `data-variant`.
  - `indicator` — raised indicator surface used by switch tracks and slider
    thumbs (`data-indicator="accent"` for tinted slider thumbs; parent
    `data-selected` styles selected tracks).
  - `switch-handle` / `switch-handle-off` / `switch-handle-on` /
    `switch-handle-pressed` / `switch-handle-pressed-off` /
    `switch-handle-disabled` — React Aria demo switch handle colors, selected
    inset shadows, and pressed horizontal stretch (the track itself does not
    scale on press).
  - `checkbox-check` — React Aria demo checkbox checkmark stroke/dash
    animation (the surrounding checkbox uses `indicator` for its glossy
    off/on shading).
  - `range-calendar-cell` — React Aria demo range-calendar cell background,
    borders, and rounded range endpoints (the inner span uses `button-base`
    quiet/selected for the glossy start/end days).
  - `field-inset` — inset input/field surface with focus-within and disabled
    states (inputs, date-range field group, select-like fields).
  - `track-inset` / `slider-fill` — inset slider/progress track and accent
    fill.
  - `popover-surface` / `popover-arrow` — overlay panel and arrow surface used
    by popovers/select/menu/tooltip/date-picker overlays.
  - `panel-surface` / `listbox-surface` — card and listbox surfaces.
  - `field-button` — small tinted square icon button inside field groups
    (date-range calendar button).
  - `focus-ring` / `focus-ring-inset` — shared accent focus outlines.
- Prefer simple Tailwind classes when a pattern is one-off; add or extend a
  custom utility when the same multi-part shadow/state pattern repeats. Keep
  components readable and avoid contradictory utility classes.

### React Aria wrapper pattern: composition over data props

React Aria components should feel like simplified React Aria, using
**composition** rather than option arrays/data props. The wrapper hides
boilerplate (portal/listbox/popover/trigger styling) and exposes small
composable parts while keeping the existing public APIs where practical.

Example (current `Select`):

```tsx
<Select
  value={query.groupBy ?? "__none__"}
  onValueChange={handleChange}
  triggerProps={{ id: "group-by" }}
>
  <SelectItem value="__none__">None</SelectItem>
  <SelectItem value="camera">Camera</SelectItem>
</Select>
```

- `Select` wraps `Select + Button + SelectValue + Popover + ListBox` and
  accepts `placeholder`, `triggerProps` and `contentProps` for escape hatches;
  it does **not** accept an `options` array. The public `value`/
  `onValueChange` props map to React Aria `selectedKey`/`onSelectionChange`.
- `SelectItem` wraps `ListBoxItem` + check indicator + text.
- New React Aria wrappers should follow the same shape: e.g. `Tabs` exposes
  `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`; `ToggleGroup` exposes
  `ToggleGroup` and `ToggleItem`; `Switch` wraps `SwitchField + SwitchButton`.
- Do not re-export raw React Aria primitives from feature components; if a new
  primitive is needed, add a focused styled wrapper in `components/ui`.

### Currently available `components/ui`

- `Button` — React Aria `Button` wrapper with the styled `<button>` look;
  `variant`: `primary | outline | ghost` (default `outline`), `size`:
  `xs | sm | md | icon` (default `md`), defaults `type="button"`.
- `ToggleButton` — React Aria `ToggleButton` styled like `Button` with
  `data-[selected]` active styles; preserves `pressed`/`defaultPressed`/
  `onPressedChange`/`disabled` props.
- `Tooltip` — React Aria `TooltipTrigger + Tooltip + OverlayArrow` wrapper
  (`content`, `children`, `side`, `delay`); `IconButtonWithTooltip` and
  `ToggleIconButtonWithTooltip` combine tooltip + icon button. Use tooltips on
  icon-only buttons to clarify icons.
- `RangeSlider` — two-thumb React Aria `Slider` wrapper (`value: [min, max]`,
  `onValueChange`, `onValueCommit`, `min`, `max`, `step`, `thumbLabels`);
  compact `h-5` track container.
- `Collapsible` — React Aria `Disclosure + DisclosurePanel` wrapper taking a
  `title` and children, with an optional right-aligned `action` slot on the
  heading; default-closed unless `defaultOpen` is set.
- `MultiSelectListbox` — compact scrollable multi-select listbox (`min-h-36`,
  ~5–6 rows visible minimum, stretches with `flex-1` where available) with
  `role="listbox"`/`role="option"` semantics; selected rows only brighten
  text (plus filled checkbox) with no row background. Options can carry an
  optional `count` shown muted right-aligned (used for camera/lens counts).
- `Input` — styled `<input>` accepting all native input props/ref.
- `NumberInput` — numeric input wrapper with hidden native spinners, custom
  up/down chevron buttons, and numeric `min`/`max`/`step` props.
- `Card`, `CardTitle`, `CardDescription` — card shell + heading/description
  typography.
- `SectionHeading` — uppercase section label with a trailing divider line
  (same style as the `Collapsible` trigger, without the chevron).
- `Alert` — error alert (`role="alert"`, error styling).
- `EmptyState` — dashed empty-state container (pass padding/margin via
  `className`).
- `Select` / `SelectItem` — compositional React Aria `Select + Popover +
  ListBox` (see example above).
- `Switch` — React Aria `SwitchField + SwitchButton` wrapper with styled
  thumb; supports `checked`, `onCheckedChange`, `disabled`, `aria-label`, and
  optional children label with `labelClassName`. Selected styling uses
  `data-[selected]`.
- `ToggleGroup` / `ToggleItem` — segmented/toggle controls (React Aria
  `ToggleButtonGroup + ToggleButton`). `type="single" | "multiple"` maps to
  selection mode; `value`/`onValueChange` keep the string/string[] API.
  `ToggleItem` supports `size="icon"` (square icon-only button) and color
  `tone` (`red | yellow | green | sky | purple`) for colored icons.
- `Tabs` / `TabsList` / `TabsTrigger` / `TabsContent` — React Aria
  `Tabs / TabList / Tab / TabPanel` wrappers with the demo underline
  `SelectionIndicator`.
- `Popover` — simplified React Aria `DialogTrigger + Pressable + Popover`
  wrapper taking `trigger` + children content props (`align`, `sideOffset`,
  `collisionPadding`, `showArrow`, `className`, controlled
  `open`/`onOpenChange`); used for the nav catalog badge uploader popover.
- `DropdownMenu` / `DropdownMenuItem` — simplified React Aria `MenuTrigger +
  Popover + Menu` wrapper taking `trigger` + items (`align`, `sideOffset`,
  `className`); menu items accept `onSelect` mapped to `onAction`.
- `DateRangePicker` — styled React Aria date-range field + popover range
  calendar, with clear button; takes `value`/`onChange` using
  `CalendarDate` endpoints and `aria-label`.

## State architecture (Zustand)

Two stores with clear separation of concerns:

1. **`useCatalogStore`** (`stores/catalog-store.ts`) — catalog data, immutable
   per import:
   - Holds `db` (sql.js `Database`), `fileName`, `status`
     (`idle|loading|ready|error`), `error`, and `loadCatalog`/`resetCatalog`.
   - Loading a new catalog closes the previous `Database` and replaces state;
     a load-id guard prevents stale async loads from winning. Never mutate
     catalog data in place.
   - `Database` is non-serializable and must stay out of persistence. The
     original catalog bytes are persisted in OPFS instead (with filename
     metadata in OPFS); the live handle and JSON stats are never persisted.
   - Hydration is started after mount (`hydrateCatalogStore`) and re-opens the
     saved bytes with sql.js; `catalogBytes` is held only while loading/opening,
     not for the lifetime of the loaded catalog.
   - Components subscribe narrowly via selectors.

2. **`useQueryStore`** (`stores/query-store.ts`) — UI/query settings, separate
   from catalog data:
   - `filterSets: Record<string, FilterSet>` — reusable filter sets keyed by
     id, so multiple `StatsQuery`s can reference the same `filterSetId` later.
   - `queries: Record<string, StatsQuery>` + `activeQueryId` — currently one
     default query is used by the charts page; the map supports multiple.
   - Mutations: `addFilter`, `upsertFilter`, `updateFilter`, `removeFilter`, `updateQuery`,
     `updateDisplay`, result-filter actions, `clearCustomFilters`,
     `clearMetadataFilters`, `resetQueries`. Setting an X axis
     equal to the current group resets the group to null (and clears stacking
     and normalization); clearing grouping clears stacking and normalization;
     switching to a line chart clears `stacked`.
   - Query display options (`StatsQuery.display`) are grouped together:
     `chartType` (`bar | line | area`), `stacked`, `normalized`, and
     `resultFilters` (post-query category filters).
   - UI-only view state (e.g. chart/table tab) stays local in React for now.
   - Persisted to localStorage via Zustand `persist` (`lr-stats-query-store`):
     `filterSets`, `queries`, and `activeQueryId`. Catalog bytes/content must
     never leave the browser.

Avoid a single giant store. No server/API routes for catalog data; everything
remains local in the browser.

## Stats querying architecture

### Query model (four settings)

Filters are decoupled into their own type/id and referenced by a query:

```ts
type FilterClause = {
  id: string;
  property: string;
  operator: "eq" | "neq" | "in" | "notIn" | "gt" | "gte" | "lt" | "lte"
          | "between" | "contains" | "isSet" | "isNotSet";
  value: FilterScalar | FilterScalar[] | [FilterScalar, FilterScalar] | null;
};

type FilterSet = {
  id: string;
  name: string;
  filters: FilterClause[];
};

type ResultFilter = {
  id: string;
  kind: "minResults" | "topN";    // post-query category filter
  value: number;
};

type ChartDisplayOptions = {
  chartType: "bar" | "line" | "area";
  stacked: boolean;
  normalized: boolean;           // sum grouped values per X category to 100%
  resultFilters: ResultFilter[]; // applied in order after aggregation
};

type StatsQuery = {
  id: string;
  name: string;
  filterSetId: string;            // references a FilterSet
  xAxis: string;                  // PropertyId; dimension for X axis / headings
  yAxis: MetricId;                // aggregation; default "count"
  groupBy: string | null;         // optional series/grouping dimension
  display: ChartDisplayOptions;
};
```

Supported examples include photos by year, photos by lens for a year, and
photos per lens grouped by star rating. `MetricId` currently covers `count`,
`avgRating`, `exportedRatio` (exported photos / total photos), extensible with
more aggregations (`min`, `max`, `sum`, `distinct`, etc.).

Display options are intentionally separate from SQL filters:
- **Normalize to 100%** only applies when grouped; for each X category it
  divides each series value by the category total and displays percentages
  (data values are 0–100 percentage points; tables/tooltips/axes include `%`).
- **Post-query result filters** operate on category totals after aggregation
  (pre-normalization) and before category sorting/display. `minResults` keeps
  categories whose total metric across groups is ≥ N and drops series/groups
  that are below N in every surviving category (so a series with ≥ N in one
  category is kept for all categories); `topN` keeps the top N categories by
  total metric. Filtered-out series are removed from chart series, legend, and
  table columns. `resultFilters` is an ordered array and
  `lib/catalog/result-filters.ts` is the extension point for future post-query
  transforms.

### Property registry (`lib/catalog/properties.ts`)

Central registry of queryable fields; each property has id, label, category
(`exif | lightroom | edits`), type (`string | number | date | boolean | enum`),
whitelisted SQL expression, required join keys, axis/group/filter capability,
sort behavior (`value | count`), filter options source, and formatter.

Current properties:
- EXIF: `captureYear`, `captureMonth` ("Capture year and month", YYYY-MM, gap
  filled), `captureMonthOfYear` (month-of-year grouping only, Jan–Dec), and
  `captureDate` (not groupable), `camera`, `lens`, plus `iso`, `aperture`,
  `focalLength`, `shutterSpeed` (stored as APEX / `log2(1/seconds)`). The
  numeric EXIF properties are axisable but not groupable and format axis
  categories using the same `STOP_SCALES` formatters as the filter sliders.
  `captureYear`, `captureMonth`, and `captureDate` fill missing timeline
  categories with zeros between min and max (year/month/day steps).
- Lightroom: `rating`, `pick`, `colorLabel`, `fileFormat`, `exported`,
  `edited`.
- Edits/AI: `hasMasks`, `hasAIMasks`, `aiDenoise`, `retouch`, `lensBlur`,
  `pointColor`, `hdr`, `grayscale`.
- Binary properties (`exported`, `edited`, and all edits/AI booleans) plus
  `pick` are not axisable.

Also exports join SQL (`JOIN_CLAUSES`/`joinKeysToSql`, base alias `image`,
joins `exif`, `camera`, `lens`, `attrs`, `develop`), operator lists per type,
static/dynamic option helpers, and `METRICS`. Extension point for keywords/
collections (to-many): use `EXISTS` filters and dedicated fan-out handling;
document whether grouping counts a photo once per value. Derived/bucketed
properties (focal length ranges, ISO buckets, etc.) belong here as SQL
expressions, never user-supplied SQL.

### Pure query compilation, execution, and reshaping

Flow is functional and staged:

1. **`compileStatsQuery(query: StatsQuery, filterSet: FilterSet): QueryPlan`**
   (`query-builder.ts`) — the single compile entry point. Pure; validates
   query/filter-set id match, property/metric/operator/capability rules,
   builds join set from X/group/metric/filter needs, binds filter values as SQL
   `?` parameters (never interpolates user values; identifiers/expressions
   only come from the registry), and returns:
   - `queries: SqlQuery[]` — currently one `"stats"` query returning
     `x_value`, `group_value`, `metric_value` long rows; plan structure allows
     multiple SQL queries later.
   - `meta` — X/group property metadata, metric label/decimals, chart type,
     stacked flag; everything needed to reshape results.
2. **`executeQueryPlan(db, plan): RawQueryResult[]`** (`engine.ts`) — runs each
   planned SQL statement with sql.js prepared statements and returns raw
   columns/rows.
3. **`buildChartData(results, plan): ChartData`** (`chart-data.ts`) — takes raw
   results + plan metadata and produces Recharts data arrays, series metadata,
   formatted pivot table columns/rows, labels, and chart options. Pipeline:
   aggregate long rows into X buckets/series → apply `display.resultFilters`
   via `applyResultFilters` on category totals → recompute series from
   surviving categories → sort by registry sort mode (`value` vs `count`) →
   apply optional per-category percentage normalization → build Recharts data
   and formatted table rows (0 for missing counts/null for missing averages;
   `%` formatting when normalized).

`queryPropertyOptions(db, propertyId)` (`facets.ts`) provides static or
distinct-value filter options from whitelisted expressions separately from
compiled stats queries.

Performance: aggregation happens in SQLite; React only receives aggregated
categories/series. Compilation/execution is memoized in `ChartsBuilder` on
`[db, query, filterSet]`; no full 28k-row scan into the UI.

## UI / stats builder

- `SiteHeader` links Dashboard (`/`) and Charts (`/charts`) and shows the
  loaded catalog filename.
- Empty pages show `CatalogUploader` only while no catalog is ready; once a
  catalog is loaded it is hidden and the nav badge popover contains the
  uploader for replacing it (new file resets/replaces the catalog store).
- `/charts`: `ChartsBuilder` (uploader handled by page/shared nav popover):
  - Query/filter card: query settings row at the top — Dimension, Metric,
    Group by (excluding same as X) — followed by the chart display row:
    Bar/Line/Area toggle (ToggleGroup), Stack series switch (bar/area
    with grouping; disabled for line), Normalize to 100% switch (requires
    grouping), and a right-aligned "Show items with at least [N] results"
    switch + positive-integer input (maps to a `minResults` result filter,
    default checked with N=1; input stays editable when unchecked), all
    vertically centered with hover states on enabled switch labels. The
    min-results control is only shown for the `count` metric; its filter value
    is ignored for other metrics. Below a `Filters` `SectionHeading` divider is the filter
    section: a compact single-line row of common filter controls (star
    rating, export status, color label, year/date) with the right-aligned "Add
    filters..." dropdown button, then a default-closed `Metadata` collapsible panel in three equal
    columns (camera multi-select listbox, lens multi-select listbox, numeric
    EXIF third-stop range sliders for focal length, aperture, shutter speed,
    ISO; each slider label sits above its slider and its value text has
    `min-w-20` to prevent layout shift), then custom filter rows only when
    present (no empty placeholder). Custom rows support add/remove,
    property-aware operators/inputs (select for static/distinct options,
    number/date/text inputs, between pairs, unary is-set operators). Current
    UI exposes all filter operators except `in`/`notIn` (supported by compiler
    for future multi-select UI). Common `between` filters support null/empty
    bounds as unbounded on that side. The underlying generic `resultFilters`
    store/engine pipeline (including `topN`) remains in place for future UI.
  - Results: title reads "<metric> by <dimension>[ and <group by>]";
    Chart/Table tabs (Tabs); error/empty/loading states; chart component
    uses Recharts, table is a scrollable numeric table.
- Dashboard `/` remains as the simple upload + total/camera/lens overview.
- Use React Aria primitives for accessible controls; lucide icons with `aria-hidden`
  when decorative; keep labels/tables/legends accessible.

## Charting: Recharts

We use **Recharts 3.x** for charts. Stats are pre-aggregated (tens to a few
hundred categories/series), which fits Recharts' responsive React components:
`ResponsiveContainer`, `BarChart`/`LineChart`/`AreaChart`, `CartesianGrid`,
`XAxis`/`YAxis`, `Tooltip`, `Legend`, and `Bar`/`Line`/`Area` series (bar/area
support stacking; area can overlap or stack). Normalized data displays `%` on
axes, tooltips, and table cells via a custom shared tooltip. The adapter is
`components/charts/stats-chart.tsx` (client-only) and consumes `ChartData`
produced by `lib/catalog/chart-data.ts`. Do not put SQL or query logic inside
chart components.

## Pull requests and previews

- Whenever linking a PR in a response, also include its Vercel preview URL
  (available from the PR's Vercel deployment/comment or `nemo-gh pr checks`).

## Migration notes

- The UI primitives were migrated from `radix-ui` to `react-aria-components`;
  `docs/radix-to-react-aria-migration.md` records the completed wrapper
  inventory, state-selector mapping, and gotchas.

## Persistence

- `useCatalogStore` persists filename metadata and the original catalog bytes
  to OPFS (`lr-stats/lr-stats-catalog.*`) via the custom OPFS `PersistStorage`
  adapter and re-opens the database with sql.js on reload; `resetCatalog`
  clears the persisted entry.
- `useQueryStore` persists filter sets, queries, and `activeQueryId` to
  localStorage (`lr-stats-query-store`) so chart settings survive reloads.
- Future ideas: show catalog size / clear-catalog UI, and optional URL params
  for shareable query views. Catalog content must never be sent to a server.

## Implementation status / phases

1. **Foundations (done)**: Next app, `sql.js` loader, basic stats, deps
   (`zustand`, `lucide-react`, `react-aria-components`, `recharts`), architecture docs.
2. **Catalog store (done)**: `catalogStore` owns load/status/error/database
   lifecycle; dashboard and charts share it.
3. **Query core (done)**: property/metric registry, `FilterSet`/`StatsQuery`
   types, pure `compileStatsQuery`, executor, chart-data builder, dynamic
   filter facets; verified against `../catalog/Catalog.lrcat`.
4. **Stats builder UI (done, first version)**: query store, React Aria filters and
   axis/group controls, chart/table result views, nav/page structure.
5. **Charts (done)**: Recharts bar/line/area charts, grouped/stacked/overlapping
   series, percentage normalization, post-query result filters (min results /
   top N), custom tooltip/legend, responsive layout, chart-table toggle.
6. **Expansion (next)**: keywords/collections (to-many), more EXIF/edit
   properties and metrics, date bucket options, multiple saved queries/filter
   sets UI, more post-query result transforms, derived/bucketed stats,
   persistence/export, more pages, targeted query-registry/compiler tests,
   chart polish (density, palette, legend for many series).

## Open decisions to confirm

- Default date bucketing and missing-value handling (`Unknown` vs filtered).
- Whether query/filter settings should persist to localStorage/URL.
- How to present many-series charts (e.g. group-by lens with 28 series).
- Additional post-query result filter kinds (e.g. per-series filtering,
  min/max category share, custom sort/limit combinations).
- Next property families / whether keywords and collections should be included
  next.
