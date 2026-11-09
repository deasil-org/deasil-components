# SegmentedLinks

The pill of `ToggleButtonGroup` where each option is its own URL, such as range presets. They are
real links, so they work before scripts load and can be shared, and the current one is marked
`aria-current="page"`.

```tsx
import { SegmentedLinks } from "deasil-components";

<SegmentedLinks
  label="Range"
  items={[
    { href: "?range=7d", label: "7 days", current: false },
    { href: "?range=30d", label: "30 days", current: true },
  ]}
/>
```

## Anatomy

```
nav.dc-segmented-links[data-size]     named by label
  ul.dc-segmented
    li > a.dc-segmented-item          aria-current="page" on the current one
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the navigation. |
| `items` | `{ href: string; label: ReactNode; current: boolean }[]` | required | |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | |
| `className` | `string` | | Added after `dc-segmented-links`. |

## Variants

The current link is `on-accent-soft` on `accent-soft` in semibold; the others are text-muted on the
surface. Tab moves between the links and Enter follows one, as for any link, because the pill is a
navigation and not a radio group. Heights come from `--dc-control-height-<size>`, so a coarse
pointer grows them to the touch target.

The pill wraps onto more lines when the links do not fit. After mounting, if the pill or a box
around it scrolls sideways, the current link is scrolled to the middle so the page opens showing
what is chosen.

## Departures

Compared with the earlier version: the component is its own export with a `size` prop, the links
are React Aria links, and the helper that scrolls the current link into view is no longer exported.
Items fill the pill to its border and are as tall as the control height, so they meet the touch
target.

Compared with other systems: Radix Themes' SegmentedControl and Material's segmented button are
buttons that change local state. Links that change the URL are the right element when each option
is a page or a shareable view, and `aria-current` is the standard way to say which one.
