# Chart helpers

The charts share a handful of pure functions and constants. They are exported from
`deasil-components/charts` so a product can build a chart of its own, or a summary, that follows the
same rules as the library's. None of them reads a colour or the window, so they run on the server.

```tsx
import { bucketFor, bucketSeries, chartMode, niceTicks, seriesColour } from "deasil-components/charts";

const days = [
  { day: "2026-09-01", value: 12 },
  { day: "2026-09-02", value: null },
];
const bucket = bucketFor(90); // "day"
const points = bucketSeries(days, bucket);
chartMode(points); // "single": one point has a value
niceTicks(1930); // [0, 1000, 2000]
seriesColour(1); // "var(--dc-color-chart-2)"
```

## Plot geometry

| Export | What it does |
|---|---|
| `PLOT_WIDTH`, `PLOT_HEIGHT` | The fixed `1000 x 240` space a line chart's SVG is drawn in. It is stretched to its box, so text and dots sit in HTML over it, placed by percentage. |
| `niceTicks(max)` | Zero and two round steps above it, the last being the top of the chart. |
| `compactNumber(value, locale?)` | `950`, `1k`, `1.2k`, `2.5M`; with a locale, written as that language does. |
| `longestLabel(labels)` | The longest label, which sizes the value gutter on a phone. |
| `xPercent(index, count)` | Where a point sits across the width, in percent. |
| `yPercent(value, top)` | Where a value sits down the height, in percent from the top. |
| `seriesColour(index)` | A `var()` reference to the series colour: the first five take `--dc-color-chart-1` to `-5`, the rest share `--dc-color-chart-other`. It is never a resolved colour, so a change of theme or mode recolours the chart without a render. |

## Rules for data

| Export | What it does |
|---|---|
| `Point` | `{ label, value: number \| null, partial?, imported?, importedShare? }`. A `null` value is a gap, not a zero. |
| `chartMode(points)` | `"empty"`, `"single"`, `"few"` or `"many"`, by how many points have a value. |
| `FEW_POINTS_MAX` | 14. Up to this many known points, each gets a dot. |
| `Bucket`, `bucketFor(days)` | `"day"`, `"week"` or `"month"`: more than 365 days is months, more than 90 is weeks. |
| `bucketSeries(days, bucket)` | Sums days into weeks (labelled by their Monday) or months; a bucket whose every day is missing stays missing. |
| `bucketText(label, bucket, strings, locale, partial?)` | A bucket's label in words, in the language: "Sep 2", "Week of Aug 31, 2026", "Sep 2026". |
| `clipBefore(points, bucket, start)` | Turns buckets that ended before `start` (an ISO day) into gaps, so time before the data began is not drawn as zero. |
| `touchesPartial(points, index)` | Whether a point is partial or next to one, which a chart draws dashed. |
| `yDomain(points)` | `[0, max]`, never an empty span. |
| `SHARE_COUNTS_BELOW`, `shareText(count, total, strings, locale)` | Below 20 in total a share reads "3 of 4"; from 20 up, a percentage that never rounds into a claim the count contradicts. |
| `TOP_ROWS`, `topWithOthers(rows, value, limit?)` | The first five rows and a total for the rest. |

`strings` is what [useStrings](i18n.md) returns.

## Helpers that belong to one chart

- `trendSummary({ title, points, strings, locale, bucket?, formatValue? })` writes the sentence a
  screen reader hears for a line chart: direction, first and last value, and total. See
  [LineChart](line-chart.md).
- `cohortGrid(cohorts, now?)` and `retentionLines(cohorts, strings, locale, now?)` read cohorts as a
  grid of week by weeks later, and as the lines a retention chart draws. See
  [RetentionChart](retention-chart.md). A cell of the grid holds `{ count, cohortSize, share, percent }`.
- `layoutFlow(flow, options)` lays out a Sankey as bars or cards. See [Sankey](sankey.md).

## Departures

Compared with the earlier version: these rules lived beside each chart in the product, and a chart
and its table could drift apart. They are now pure functions with their own tests, so every chart
applies the same one.
