# React Aria UI primitives

The UI primitives were migrated from `radix-ui` to
`react-aria-components` (`@internationalized/date` continues to back the
date-range picker). `radix-ui` has been removed from `package.json` and
`pnpm-lock.yaml`.

All imports live in `components/ui/`; feature components use those wrappers
instead of importing primitives directly. The public wrapper APIs were kept as
close to the previous ones as possible so feature components did not need
rewriting.

## Wrapper inventory

| Wrapper file | React Aria component(s) |
| --- | --- |
| `button.tsx` | `Button` |
| `tabs.tsx` | `Tabs`, `TabList`, `Tab`, `TabPanel` |
| `toggle-group.tsx` | `ToggleButtonGroup`, `ToggleButton` |
| `toggle-button.tsx` | `ToggleButton` |
| `range-slider.tsx` | `Slider`, `SliderTrack`, `SliderFill`, `SliderThumb` |
| `select.tsx` | `Select`, `Button`, `SelectValue`, `Popover`, `ListBox`, `ListBoxItem` |
| `dropdown-menu.tsx` | `MenuTrigger`, `Popover`, `Menu`, `MenuItem` |
| `collapsible.tsx` | `Disclosure`, `DisclosurePanel`, `Button` |
| `tooltip.tsx` | `TooltipTrigger`, `Tooltip`, `OverlayArrow` |
| `popover.tsx` | `DialogTrigger`, `Pressable`, `Popover` |
| `switch.tsx` | `SwitchField`, `SwitchButton` |
| `date-range-picker.tsx` | `DateRangePicker`, `DateInput`, `DateSegment`, `RangeCalendar`, `Popover`, `Dialog` |

`Select` uses the React Aria select composition (`Select` + `Button` +
`SelectValue` + `Popover` + `ListBox`), with `SelectItem` wrapping
`ListBoxItem` and a `Check` indicator. The popped listbox uses
`min-w-(--trigger-width)`, which React Aria sets on its popover.

## State-selector differences

React Aria exposes state through data attributes that differ from Radix. The
wrappers style with React Aria attributes (or render-prop `className`/children
when composed state is needed):

| Radix selector | React Aria selector |
| --- | --- |
| `data-[state=on]` | `data-[selected]` |
| `data-[state=checked]` | `data-[selected]` |
| `data-[state=open]` | `data-[expanded]` (Disclosure) / `data-[open]` where applicable |
| `data-[state=active]` | `data-[selected]` (Tabs) |
| `data-[highlighted]` | `data-[focused]` (ListBox/Menu) |
| `data-[disabled]` | `data-[disabled]` |
| `data-[focus-visible]` | `data-[focus-visible]` |

## Behaviors worth remembering

- React Aria primitives are more compositional than Radix. Wrappers own the
  popover/listbox/menu/trigger boilerplate while keeping feature components on
  the same simplified APIs.
- `Button`, `ToggleButton`, `ToggleItem`, menu triggers, and tooltip triggers
  use React Aria press/focus wiring. `Popover` wraps its trigger in `Pressable`
  inside `DialogTrigger` so plain trigger elements work and retain Escape /
  outside-click / focus-return behavior.
- `Switch` uses `SwitchField` + `SwitchButton`; optional children are rendered
  inside the label so clicking the label text toggles the switch.
- `Tooltip` uses `OverlayArrow` with the same triangle SVG as before and
  translates the old `side`/`sideOffset` props to `placement`/`offset`.
- `Select` keeps `value`/`onValueChange`, `triggerProps`, and `contentProps`.
  `triggerProps` `aria-label` is forwarded to the Select root as well as the
  trigger so accessible naming works without extra markup.
- `ToggleGroup` keeps the `type`, `value`, and `onValueChange` API and maps it
  to React Aria's `selectionMode`, `selectedKeys`, and `onSelectionChange`.
- `RangeSlider` keeps `[min, max]` values and maps `onValueChange` /
  `onValueCommit` to React Aria's `onChange` / `onChangeEnd`.
- Keep ref forwarding through every `components/ui` wrapper.
- React Aria does not add visual styles; keep all Tailwind cursor, size,
  radius, light/dark, focus-ring, and disabled styling in the wrappers.
