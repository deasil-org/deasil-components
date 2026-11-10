# MultiLineChart

Up to five series over time in the fixed categorical order, with a legend, a shared scale, a data
table and a crosshair that names every line. Import it from `deasil-components/charts`.

```tsx
import { MultiLineChart } from "deasil-components/charts";

<MultiLineChart
  title="Visitors by country"
  series={{
    bucket: "day",
    lines: [
      { value: "us", label: "United States", points: usPoints },
      { value: "ca", label: "Canada", points: caPoints },
    ],
  }}
  other={{ label: "Other", points: restPoints }}
  formatValue={(value) => `${value.toLocaleString("en")} visitors`}
/>
```

## Anatomy

```
ChartFrame
  .dc-chart-plot              as LineChart
    svg.dc-chart-svg          role="img", described by the keyboard hint and the legend
      path.dc-chart-series.dc-chart-line[data-series]   one per line shown
    div.dc-chart-tooltip      role="status": every shown line's figure at the point
  ul.dc-chart-legend          only with more than one line
    li > ToggleButton.dc-chart-legend-button
      svg.dc-chart-swatch     the line's colour and dash
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. |
| `series` | `{ bucket; lines: { value; label; points }[] }` | | Required. The lines share their buckets; the first line's labels name them. `value` identifies a line. |
| `other` | `{ label; points }` | | Everything beyond the five, as one muted, dashed line. |
| `description` | `string` | the totals | What a screen reader hears, when totals over the range would mislead. |
| `formatValue` | `(value: number) => string` | the number for the locale | Writes a value with its unit. |
| `status` | `FrameStatus` | `"ready"` | See ChartFrame. |
| `empty`, `onRetry`, `message`, `headingLevel`, `className` | | | Passed to ChartFrame. |

## Variants

- **Colour order.** Each line keeps the colour of its place in the order given, `chart-1` to
  `chart-5`, so a table sorted differently never repaints one. Lines past five are not drawn; give
  them as `other`.
- **Other.** Drawn in `chart-other` and dashed, never a sixth hue.
- **Legend.** Each entry shows the line's style, a short line in its colour and dash, and hides or
  shows that line. The scale follows the lines shown. The last line shown cannot be hidden, and if
  new data arrives and every line drawn was hidden, they all show again. A hidden entry is struck
  through and faded, not recoloured.
- **Few, one or no points,** gaps, partial buckets and invalid values follow LineChart. One point
  lists each line's figure with its swatch; the crosshair stops only where a shown line has a
  figure.
- **Imported data.** `Point.imported` is accepted, but this chart does not draw imported-data
  bands.

## Inspecting a point

Hover, tap and keyboard behave as in LineChart: tap to show the nearest point, tap again to move
it, tap outside to dismiss; arrows, Home, End and Escape from the focused plot. The tooltip lists
the shown lines at that point, largest first, and is a polite live region that announces the same
sentence. The table toggle stays the full alternative, with a column per line.

## Forced colours

Under forced colours every line draws in `CanvasText`, so the five series and Other are told apart
by dash pattern (solid, long dash, dots, dash-dot, short dash, and dash-dot-dot), in the lines and in
the legend and tooltip swatches that name them.

## Departures

- `unit` is replaced by `formatValue`, which writes each figure with its unit.
- Line styles are carried into the legend, tooltip and single-point list, not only the colour.
- Tap-to-inspect on coarse pointers; Home, End and Escape on the keyboard.
- Lines are keyed by `value`, and positions by index, so repeated labels do not collide.
