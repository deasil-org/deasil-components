# RetentionChart

Weekly cohort retention: one line per cohort over the weeks since its first, a legend, and a table
of every cohort by week. Import it from `deasil-components/charts`.

```tsx
import { RetentionChart } from "deasil-components/charts";

<RetentionChart
  title="Weekly cohorts"
  now={new Date()}
  cohorts={[
    { week: "2026-08-03", offset: 0, count: 40 },
    { week: "2026-08-03", offset: 1, count: 20 },
    { week: "2026-08-10", offset: 0, count: 30 },
  ]}
/>
```

## Anatomy

```
ChartFrame
  .dc-chart-plot              as LineChart
    ul.dc-chart-y-labels      shares, as the language writes a percentage
    svg.dc-chart-svg          role="img", described by the keyboard hint and the legend
      path.dc-chart-series.dc-chart-line[data-series]   one per cohort shown
    div.dc-chart-tooltip      role="status": every shown cohort's share at the week
    ul.dc-retention-x-ticks   a number under every week
    p.dc-retention-x-title
  ul.dc-chart-legend          one ToggleButton per cohort drawn
  p                           how many cohorts the table has beyond those drawn
table.dc-retention-table      behind the Table switch: cohort by week, every cell a figure
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. |
| `cohorts` | `{ week; offset; count }[]` | | Required. `week` is the ISO date the cohort's week starts on (UTC); `offset` counts weeks after it, 0 being the cohort's size. |
| `now` | `Date` | | Today. With it a week that has begun and has no row reads 0%; without it every missing week stays missing. |
| `axisTitle` | `string` | "Weeks since the cohort began" | Names the horizontal axis. |
| `status` | `FrameStatus` | `"ready"` | See ChartFrame. |
| `empty`, `onRetry`, `message`, `headingLevel`, `className` | | | Passed to ChartFrame. |

## Variants

- **Lines, not a heat grid.** A cohort chart asks how fast people stop coming back and whether newer
  cohorts hold on better, which is a shape over time. The five most recent cohorts with a later
  week are drawn, in `chart-1` to `chart-5`; the table keeps them all and a note says how many.
- **Week 0 is left out** of the drawing: it is 100% for every cohort and would squash the weeks
  people compare.
- **Missing weeks.** A week with no row is a gap in the line and a dash in the table, never 0%,
  unless `now` shows the week has already begun.
- **Nothing to draw.** When no cohort has a later week, the frame shows its empty state.
- **Legend.** Each entry hides or shows its cohort; the scale follows the cohorts shown, and the last
  one cannot be hidden.

## The table

Each cell prints the share as text and the counts beneath it ("45%", "18 of 40"). Behind it is a
quarter-step shade from `--dc-color-accent` (`data-step` 1 to 4, 0 for nobody back), made in CSS with
`color-mix`, so it follows the theme and mode without a render. The shade is a second cue only: the
figure is always there as text.

## Forced colours

Lines draw in `CanvasText` and are told apart by dash pattern, as in MultiLineChart, in the lines
and the swatches. Shaded table cells lose their background, so each gets a `CanvasText` border, and
the two darker steps a heavier one.

## Departures

- Cohort fields are `week`, `offset` and `count` rather than product-specific names.
- Words are the library's own, in five languages; `axisTitle` replaces the axis name.
- It builds its own table: the cohort-by-week table comes from the same data.
- There is no `formatValue`: shares are percentages written for the active language, and counts are
  plain numbers.
- Inspecting uses the shared hook: tap on touch screens, and Home, End and Escape on the keyboard.
