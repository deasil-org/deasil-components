# Meter

A quantity within a range, such as usage against a limit. Built on React Aria's `Meter`. For a task
that is under way, use `ProgressBar`.

```tsx
import { Meter } from "deasil-components";

<Meter label="Storage" value={30} />
<Meter label="Events" value={2500} maxValue={10000} valueLabel="2,500 of 10,000" />
```

## Anatomy

```
.dc-meter-wrap
  .dc-progress.dc-meter              role=meter; data-tone
    .dc-progress-head > .dc-progress-label, .dc-progress-value
    .dc-progress-track > .dc-progress-fill
  .dc-meter-marks                    optional list of marks, outside the meter
    .dc-meter-mark                   data-current, data-edge
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | A visible label. Give this or `aria-label`. |
| `aria-label` | `string` | | Names the meter when there is no visible label. |
| `value` | `number` | | |
| `minValue`, `maxValue` | `number` | `0`, `100` | |
| `formatOptions` | `Intl.NumberFormatOptions` | percent | How React Aria formats the value text. |
| `valueLabel` | `string` | | Replaces the figure shown and the value text read out. |
| `tone` | `"accent" \| "success" \| "warning" \| "danger"` | `"accent"` | The fill's colour. |
| `marks` | `{ at: number; label: string; sublabel?: string; current?: boolean }[]` | | Labels along the scale. |
| `scale` | `"linear" \| "stepped"` | `"linear"` | `stepped` spaces the marks evenly. Needs `marks`. |
| `className` | `string` | | Added to the wrapper. |

## Variants

The figure is React Aria's formatted value text, in the active locale. The fill is the tone's colour
on the neutral soft track, and every tone keeps 3:1 against the track in every theme and mode (the
tests compute it). The tone is decoration: the label and value text must say what the quantity is
and, if it matters, that it is high.

The marks are a list outside the meter element, because a meter's contents are not read out and the
marks say something. In forced-colours mode the track is bordered in `CanvasText` and the fill is
`Highlight` with a `CanvasText` edge.

## Departures

- The earlier meter was drawn by hand because React Aria's meter once failed the accessibility
  checks; it now uses React Aria's `Meter`. Before React Aria Components 1.22 its role was
  `meter progressbar`, which axe 4.13 and later reject, so the library asks for 1.22.1 or later.
- It is a `role="meter"` element, so `valueLabel` replaces the value text as well as the figure.
- `tone` is new; the earlier meter was always accent.
- `marks` are placed by logical position, so they mirror in right-to-left languages.
