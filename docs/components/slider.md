# Slider

One value picked along a range by dragging a thumb, such as a volume or a zoom. Built on React
Aria's `Slider`. For a value that is shown but not changed, use `Meter`; for an exact figure, use
`NumberField`.

```tsx
import { Slider } from "deasil-components";

<Slider label="Volume" minValue={0} maxValue={1} step={0.01} defaultValue={0.6}
  formatOptions={{ style: "percent", maximumFractionDigits: 0 }} />
<Slider aria-label="Volume for the video" defaultValue={30} />
<Slider label="Music" orientation="vertical" defaultValue={40} />
```

## Anatomy

```
.dc-slider                         data-orientation, data-disabled
  .dc-slider-head                  only with a visible label
    .dc-slider-label
    .dc-slider-output              the formatted value
  .dc-slider-track                 takes a press; ::before is the groove
    .dc-slider-fill                from the start of the range to the value
    .dc-slider-thumb               data-focus-visible, data-dragging; holds the range input
  .dc-slider-output                here instead, when there is no visible label
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | A visible label. Give this or `aria-label`. |
| `aria-label` | `string` | | Names the slider when there is no visible label. |
| `value`, `defaultValue` | `number` | | |
| `minValue`, `maxValue` | `number` | `0`, `100` | |
| `step` | `number` | `1` | |
| `formatOptions` | `Intl.NumberFormatOptions` | | How React Aria formats the figure and the value read out. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | |
| `showValue` | `boolean` | `true` | Shows the figure. It is read out either way. |
| `className` | `string` | | Added to `.dc-slider`. |

`onChange` reports every move; `onChangeEnd` reports the value when a drag or a key press ends, which
is the one to save. `isDisabled` keeps React Aria's name.

## Variants

With a visible label the figure sits at the end of the label's line. With only an `aria-label` it
follows the track on the same line, so a slider fits in a row of other controls. Upright, the track
runs from the bottom up, `10rem` long, and the label and figure sit above it.

The fill is the accent on the neutral soft groove and keeps 3:1 against it in every theme and mode;
the thumb's accent edge keeps 3:1 against the surface and the raised surface (the tests compute
both). The track is the thumb's height, `1.25rem`, and a coarse pointer gets the full
`--dc-touch-target`. Two custom properties on `.dc-slider` change the size: `--slider-thumb` and,
upright, `--slider-length`.

Arrow keys move by a step, Page Up and Page Down by a tenth of the range, and Home and End to either
end. In right-to-left languages a horizontal slider runs from the right. In forced-colours mode the
groove is bordered in `CanvasText`, the fill is `Highlight`, and the thumb is a `ButtonFace` circle
with a `ButtonText` edge.

## Departures

- New in this library. AnalyticsTrend had no slider.
- A single value only. React Aria's range of two thumbs is not offered.
