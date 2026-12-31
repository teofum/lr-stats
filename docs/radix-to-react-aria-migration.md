# Migrating UI primitives from Radix to React Aria

Notes for a possible future PR replacing `radix-ui` with
`react-aria-components`. Both libraries currently coexist because the capture
date filter uses React Aria's `DateRangePicker`. Do not remove `radix-ui` until
every import below is gone and the replacement wrappers are verified.

## Current Radix inventory

All Radix imports live in `components/ui/`:

| Wrapper file | Radix primitive(s) |
| --- | --- |
| `tabs.tsx` | `Tabs` |
| `toggle-group.tsx` | `ToggleGroup`, `ToggleGroup.Item` |
| `range-slider.tsx` | `Slider` |
| `select.tsx` | `Select` |
| `toggle-button.tsx` | `Toggle` |
| `dropdown-menu.tsx` | `DropdownMenu` |
| `collapsible.tsx` | `Collapsible` |
| `tooltip.tsx` | `Tooltip` |
| `popover.tsx` | `Popover` |
| `switch.tsx` | `Switch` |

`package.json` currently has `radix-ui` and `react-aria-components` (plus
`@internationalized/date` for the date picker). The goal of a migration should
be to keep the `components/ui` public APIs as stable as possible so feature
components do not need rewriting.

## React Aria equivalents

React Aria Components (`react-aria-components` 1.23+) covers every primitive we
currently use from Radix. It is not a 1:1 API swap; most primitives are more
compositional and use different state attributes.

| Current wrapper | React Aria replacement | Notes |
| --- | --- | --- |
| `Switch` | `SwitchField` + `SwitchButton` | Plain `Switch` is deprecated in 1.23. Markup/label structure changes; use `isSelected` and `onChange`; style with `data-selected` instead of `data-state=checked`. |
| `ToggleButton` | `ToggleButton` | Uses `isSelected`/`onChange` (or `onPress`); active styling is `data-selected`, not `data-state=on`. |
| `ToggleGroup` / `ToggleItem` | `ToggleButtonGroup` + `ToggleButton` | Use `selectionMode="single" \| "multiple"` and `selectedKeys`/`onSelectionChange`; no Radix `type`/`value`/`onValueChange`. Need to map our array/string values to keys and preserve square `size="icon"` + color tone styling. |
| `RangeSlider` | `Slider` + `SliderTrack` + `SliderThumb` (+ `SliderFill`) | React Aria supports multiple thumbs for range values. Check controlled array value API and keyboard/step behavior carefully; current wrapper takes `[min, max]`. |
| `Select` / `SelectItem` | `Select` + `Button` + `SelectValue` + `Popover` + `ListBox` + `ListBoxItem` | Much more compositional than Radix Select. Map our `value`/`onValueChange` prop to `selectedKey`/`onSelectionChange`; listbox options use `data-focused`/`data-selected`, not `data-highlighted`. No `options` array should be introduced; keep composition. |
| `DropdownMenu` / `DropdownMenuItem` | `MenuTrigger` + `Button` + `Menu` + `MenuItem` (usually in `Popover`) | Menu item selection uses `onAction`/keys rather than Radix `onSelect`; highlight state is `data-focused`. Keep the simplified `trigger` + children wrapper API. |
| `Collapsible` | `Disclosure` / `DisclosureGroup` + `DisclosurePanel` | Trigger often uses a `Button slot="trigger"`; open state is `data-expanded` rather than `data-state=open`. Update the chevron rotation selector in `collapsible.tsx`. |
| `Tooltip` | `TooltipTrigger` + `Tooltip` | Trigger must be a ref-forwarding focusable/pressable element. Our current tooltip wraps a `<span>` around icon toggle items; check focus/hover behavior and keep the `content`, `delay`, `side` API. RAC uses its own overlay/trigger wiring. |
| `Popover` | `Popover` + often `DialogTrigger`/`PopoverTrigger`/`Dialog` | RAC Popover is positioned relative to an overlay trigger context or `triggerRef`; controlled `isOpen`/`onOpenChange` is available. The nav catalog popover needs focus management (`Dialog` or equivalent) and should preserve Escape/focus-return behavior. Placement props differ from Radix (`placement` vs `side`). |
| `Tabs` | `Tabs` + `TabList` + `Tab` + `TabPanels` + `TabPanel` | Controlled state uses `selectedKey`/`onSelectionChange`, not `value`/`onValueChange`; active state is `data-selected`, not `data-state=active`. Verify chart/table panel mounting behavior. |

## Styling and state-selector differences

Radix and React Aria both expose state via data attributes, but the names
differ. Existing Tailwind classes will need mechanical updates:

| Radix selector | React Aria selector |
| --- | --- |
| `data-[state=on]` | `data-[selected]` |
| `data-[state=checked]` | `data-[selected]` |
| `data-[state=open]` | `data-[expanded]` (Disclosure) / `data-[open]` where applicable (check per component) |
| `data-[state=active]` | `data-[selected]` (Tabs) |
| `data-[highlighted]` | `data-[focused]` (ListBox/Menu) |
| `data-[disabled]` | `data-[disabled]` (render prop `isDisabled`) |
| `data-[focus-visible]` | `data-[focus-visible]` |
| hover/focus pseudo classes | RAC also provides `data-[hovered]`, `data-[focused]`, `data-[pressed]` render props; plain Tailwind `hover:` still works where appropriate |

Use React Aria's render-prop `className` functions when styling depends on
composed state (for example calendar cells, range selection, validation).
Continue using `cn` from `classnames`; remember it does not merge conflicting
Tailwind utilities, so conditional classes should avoid contradictory values.

## Behavioral gotchas

- Prefer `onPress` over `onClick` for React Aria buttons/toggle buttons/menu
  items; React Aria handles touch/mouse/keyboard press semantics.
- Disabled props usually become `isDisabled`, not native `disabled` on RAC
  components; wrapper components should translate if keeping native-looking
  APIs.
- React Aria components render semantic elements differently in places:
  - `SwitchField`/`SwitchButton` replaces our `<label><Switch /></label>`
    composition; check click-on-label and form behavior.
  - `Select` requires explicit popover/listbox composition and portals.
  - `Popover`/`Dialog`/`Menu` need trigger context or `triggerRef`; make sure
    portals remain styled (`z-50`, border, background, shadow).
  - `Tabs` panel content may mount differently; verify chart/table switching and
    Recharts sizing.
- Tooltips/menus/selects inside `ToggleGroup`/`Tooltip` wrappers depend on refs
  and composition (`asChild` in Radix vs `TooltipTrigger`/`DialogTrigger` in
  React Aria). Keep ref forwarding in all `components/ui` wrappers.
- React Aria does not add pointer cursors, sizes, radii, or visual styles; keep
  all Tailwind styling, `cursor-pointer`/`cursor-not-allowed`, light/dark
  variants, focus rings, and disabled opacity in our wrapper classes.
- React Aria's `DateRangePicker` is already migrated and is a good reference
  for wrapping RAC components with Tailwind (`components/ui/date-range-picker.tsx`).
  It uses `CalendarDate` from `@internationalized/date` for controlled values.
- `@internationalized/date` is already a direct dependency because of the date
  picker; avoid adding another date/calendar library.
- Consider `I18nProvider`/`RouterProvider` if locale-specific or link routing
  behavior becomes necessary; current components rely on defaults.

## Bundle and dependency considerations

- `react-aria-components` is tree-shakeable through its ESM root entry; import
  only the components needed (as the date picker does). Do not deep-import
  internal/private paths.
- The full `react-aria-components` package is significantly larger than
  `radix-ui`'s tree-shaken subset. Migrating everything removes duplicated
  overlay/accessibility code and the `radix-ui` package, but total runtime JS may
  still grow; measure the production bundle after migration.
- Only remove `radix-ui` from `package.json` / `pnpm-lock.yaml` after
  `grep -R "radix-ui" components` returns no imports and the build passes.
- Keep `react-aria-components` at the root ESM entry so Next/Turbopack can
  tree-shake unused primitives.

## Suggested migration order

1. Simple single-purpose controls: `Switch`, `ToggleButton`, `Tooltip`,
   `Collapsible`.
2. `ToggleGroup` and `RangeSlider` (state/key mapping and two-thumb behavior).
3. `Tabs` and `DropdownMenu`.
4. `Select` (most compositional; verify popover positioning, typeahead, scroll).
5. `Popover` last (nav catalog badge; verify focus trap/return and Escape).

For each step, check light/dark styling, keyboard/ARIA behavior, pointer
cursors, disabled states, portal z-index/positioning, and `next build`. Keep
feature components on the `components/ui` wrapper APIs so a later PR can remove
`radix-ui` without touching chart/dashboard logic.
