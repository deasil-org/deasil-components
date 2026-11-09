# ChartFrame

The panel every chart shares: its title, the state the data is in, and a switch between the chart
and a table of the same numbers. Import it from `deasil-components/charts`.

```tsx
import { ChartFrame, seriesColour } from "deasil-components/charts";

<ChartFrame title="Visitors" status={status} table={<VisitorsTable />} onRetry={reload}>
  <path d="…" fill="none" style={{ stroke: seriesColour(0) }} />
</ChartFrame>
```

## Anatomy

```
section.dc-chart-frame      aria-labelledby the title; aria-busy while loading; data-status
  .dc-chart-head
    .dc-heading.dc-chart-title
    ToggleButton            only with a table, when the chart is drawn
  .dc-chart-body            the chart, the table, or the state that replaces them
  .dc-text.dc-chart-note    only when partial
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. Names the region and heads it. |
| `status` | `"ready" \| "loading" \| "empty" \| "error" \| "partial"` | | Required. |
| `children` | `ReactNode` | | The chart, drawn when `ready` or `partial`. |
| `empty` | `{ title; description?; action? }` | "No data" | The empty state's words and its one action. |
| `onRetry` | `() => void` | | Shows a "Try again" button with the error. |
| `table` | `ReactNode` | | The same numbers as a table, behind a "Table" toggle. |
| `message` | `string` | | Replaces the error's words, or the note under a partial chart. |
| `headingLevel` | `1 \| … \| 6` | `3` | The title's level, which belongs to the page's outline. |
| `className` | `string` | | Added after the component's own classes. |

## Variants

Each status replaces the chart outright, so there are never empty axes to squint at.

- `ready`: the chart, or the table when the toggle is pressed.
- `loading`: a skeleton, with `aria-busy` on the region and "Loading" for screen readers.
- `empty`: an empty state with the `empty` words, or "No data".
- `error`: an alert with the message and, given `onRetry`, a retry button.
- `partial`: the chart with a visible note that some data is still arriving.

The toggle is a pressed button named "Show {title} as a table", so keyboard and screen-reader
readers reach the numbers; the table sits in a focusable, labelled box that scrolls sideways. In forced-colours mode the frame is outlined in `CanvasText`, and SVG
paint stays as authored unless the browser forces it (`forced-color-adjust: auto`). A chart's own
lines should carry the `dc-chart-line` class and its fills `dc-chart-fill`, which draw in
`CanvasText` when colours are forced. In forced colours every series draws in `CanvasText`, so charts with several series must tell them apart by dash pattern, marker or direct label.

## Departures

- `status` is a plain string; product-specific states (a first run, a filter with no match) are
  the `empty` prop.
- The table switch is a library `ToggleButton` with an icon, not a styled one-off.
- The frame is a region with a heading, rather than a panel with a heading bar.
- `actions` and `note` are not carried over; put a chart's own choices beside it, and a note in
  `message` or under the frame.
