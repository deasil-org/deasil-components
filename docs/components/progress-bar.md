# ProgressBar

Progress of a task: a determinate bar with a value, or an indeterminate one for work of unknown
length. Built on React Aria's `ProgressBar`. For a quantity in a range, use `Meter`.

```tsx
import { ProgressBar } from "deasil-components";

<ProgressBar label="Uploading" value={40} />
<ProgressBar label="Importing" isIndeterminate />
```

## Anatomy

```
.dc-progress.dc-progress-bar         role=progressbar; data-indeterminate
  .dc-progress-head > .dc-progress-label, .dc-progress-value
  .dc-progress-track > .dc-progress-fill
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | A visible label. Give this or `aria-label`. |
| `aria-label` | `string` | | Names the bar when there is no visible label. |
| `value` | `number` | | |
| `minValue`, `maxValue` | `number` | `0`, `100` | |
| `formatOptions` | `Intl.NumberFormatOptions` | percent | How React Aria formats the value text. |
| `isIndeterminate` | `boolean` | `false` | Work of unknown length. There is no value and no figure. |
| `hideValue` | `boolean` | `false` | Hides the figure beside the label. The value text is still read out. |
| `className` | `string` | | Added after the bar's own classes. |

## Variants

Determinate and indeterminate. The fill is the accent colour on the neutral soft track, which keeps
3:1 in every theme and mode.

- **Reduced motion.** The indeterminate bar slides along the track. Under
  `prefers-reduced-motion: reduce` the animation is removed outright and the bar shows as a static,
  part-filled fill.
- **Forced colours.** The track is bordered in `CanvasText` and the fill is `Highlight` with a
  `CanvasText` edge, because backgrounds are dropped.
- **Right to left.** The sliding direction reverses.

## Departures

- It is new as a visible bar. The library's earlier progress element was only the spinner inside
  buttons and fields, which is unchanged.
- It has one tone. A task's progress is not good or bad; use `Meter` for that.
