# BarList

A ranked list with a bar behind each row's size: the top five rows, then one Others row. Import it
from `deasil-components/charts`.

```tsx
import { BarList } from "deasil-components/charts";

<BarList
  title="Top sources"
  labelHeading="Source"
  valueHeading="Visitors"
  total={4647}
  rows={[
    { label: "Search", value: 2104 },
    { label: "Direct", value: 1311, href: "/direct" },
  ]}
/>
```

## Anatomy

```
ChartFrame                       the title, the state, the Table toggle
  table.dc-bar-list              caption hidden; columns: label, value, share
    th[scope=row]                the label, or a link; then the bar
      span.dc-bar-list-track     aria-hidden
        span.dc-bar-list-bar     sized against the largest row
  p.dc-bar-list-more             the optional link to the full report
```

The Table toggle shows the same table without bars.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. Names the region and the table. |
| `rows` | `BarRow[]` | | Required. `{ label, value, href? }`, largest first. |
| `total` | `number` | | Required. What every share is of: the whole range, not the sum of `rows`. |
| `labelHeading`, `valueHeading` | `string` | | Required column headings. |
| `formatValue` | `(value: number) => string` | the number for the locale | Writes a value with its unit. |
| `status` | `FrameStatus` | `"ready"` | Ready with no rows reads as empty. |
| `bare` | `boolean` | `false` | Just the table, with no frame, for several lists in one panel. |
| `rest` | `{ rows: number; value: number }` | | Rows you left out of `rows`; they join Others. |
| `seeAll` | `{ href: string; label: string }` | | A link after the list. |
| `empty`, `onRetry`, `message`, `headingLevel`, `className` | | | Passed to ChartFrame. |

## Variants

- A share is a percentage, `<1%` or `>99%` at the edges. When `total` is under 20 it reads as a
  count instead, such as "3 of 4".
- Others is a plain word, not a count of rows, so it reads the same in every language.

## Forced colours

A bar is a background, which colours-forced mode drops. The track gets a `CanvasText` border and the
bar fills with `CanvasText`, so its length still reads.

## Departures

- The "filter to this" wording on row links is gone. A row's `href` makes its label a plain link.
- The first-run status became the frame's `empty` slot.
- Values and shares are written for the active locale, and `formatValue` replaces the bare number.
- Others does not say how many rows it holds.
