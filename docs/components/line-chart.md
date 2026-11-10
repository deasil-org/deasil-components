# LineChart

One series over time, with a scale, a data table and a point you can inspect by hover, tap or
keyboard. Import it from `deasil-components/charts`.

```tsx
import { LineChart } from "deasil-components/charts";

<LineChart
  title="Visitors per day"
  points={[
    { label: "2026-09-01", value: 120 },
    { label: "2026-09-02", value: null }, // a gap
    { label: "2026-09-03", value: 150 },
  ]}
  formatValue={(value) => `${value.toLocaleString("en")} visitors`}
/>
```

## Anatomy

```
ChartFrame                    the title, the state, the Table toggle
  .dc-chart-plot
    ul.dc-chart-y-labels      zero and two round steps, hidden from assistive technology
    .dc-chart-canvas
      svg.dc-chart-svg        role="img", named by the trend; focusable
        line.dc-chart-gridline
        path.dc-chart-area.dc-chart-fill
        path.dc-chart-series.dc-chart-line                    solid through whole buckets
        path.dc-chart-series.dc-chart-line.dc-chart-partial   dashed into a partial bucket
        line.dc-chart-crosshair
      span.dc-chart-point     dots, in HTML so they stay round
      div.dc-chart-tooltip    role="status": the live region and the visible figure
    p.dc-chart-x-labels       first and last bucket
    span.dc-visually-hidden   the keyboard hint, the plot's description
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. Names the region, heads it, and is the table's value column. |
| `points` | `Point[]` | | Required. `{ label, value, partial? }` in order. `null` is a gap. |
| `bucket` | `"day" \| "week" \| "month"` | `"day"` | What each point counts. Labels are ISO days, a week's Monday, or `YYYY-MM`. |
| `formatValue` | `(value: number) => string` | the number for the locale | Writes a value with its unit in your language, such as "1 234 visiteurs". |
| `status` | `FrameStatus` | `"ready"` | See ChartFrame. |
| `empty`, `onRetry`, `message`, `headingLevel`, `className` | | | Passed to ChartFrame. |

The unit is part of `formatValue`'s result rather than a prop of its own, because a bare unit word
cannot be pluralised correctly in every language.

## Variants

What is drawn follows the number of known points:

- none: the frame's empty state ("No data" or your `empty` words).
- one: the figure alone, with its date. A line needs a second point.
- up to 14: a hollow dot on every point.
- more: the line alone.

A value that is `null`, `NaN` or infinite is a gap: the line breaks there rather than guessing
across it. A negative value is drawn on the baseline. All-equal values and all zeros draw a flat
line on a 0, 1, 2 scale. A label that is not a date is shown as written.

A point marked `partial` (a week the range cuts, or today) is dashed into and drawn with a dashed
dot, so a bucket that is still filling is not read as a fall. In forced colours the segment keeps
its series' dash and the hollow dot marks it.

`Point.imported` is part of the shared `Point` type and is accepted, but this chart does not draw
imported-data bands.

## Inspecting a point

- **Mouse and pen:** hover moves the crosshair to the nearest point; leaving clears it.
- **Touch:** tap the plot to show the nearest point's tooltip. Tapping elsewhere on the plot moves
  it; tapping outside the plot dismisses it. A touch never hovers, so lifting a finger leaves the
  tooltip in place.
- **Keyboard:** focus the plot, then use the left and right arrows to move between points, Home and
  End to jump, and Escape to dismiss. Gaps are skipped.

The tooltip is a polite live region (`role="status"`), so each point is announced as it changes. The
alternative, `aria-activedescendant`, needs a node with a role for every point; the plot is a single
image-role element, and giving 90 points their own roles would turn a chart into a long listbox
that repeats the table. The data table stays the complete alternative: the "Table" toggle shows
every value in a focusable, labelled scroll region.

## Forced colours

Lines and fills carry `dc-chart-line` and `dc-chart-fill`, which draw in `CanvasText` when colours
are forced. A single series needs nothing more. Dots, the crosshair and the tooltip use `Canvas` and
`CanvasText`, and gridlines use `GrayText`.

## Departures

- `unit` is replaced by `formatValue`, so the unit is written in the right language and number.
- The trend sentence is built from five translated strings that take the written values as
  `{first}`, `{last}` and `{total}`.
- Hover became tap-to-inspect on coarse pointers, with Home, End and Escape added to the arrows.
- The chart is a library `ChartFrame`, with its Table toggle, loading, error and partial states.
- Dates that are not valid are written as they came instead of throwing.
- Product-specific marks (shaded stretches of data from another source, with their own notes) are
  not part of the component.
