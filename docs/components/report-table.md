# ReportTable

A report page's table: each row with its count, its share of the whole with a short bar, and its
change on the previous period. It is a library `Table` with sorting and paging added. Import it from
`deasil-components/charts`.

```tsx
import { ReportTable } from "deasil-components/charts";

<ReportTable
  caption="Visitors by country"
  nameHeading="Country"
  valueHeading="Visitors"
  denominator={2840}
  previousTitle="previous 30 days"
  rows={[{ value: "ca", label: "Canada", count: 1300, previous: 1000 }]}
  actions={(row) => <a href={`/filter/${row.value}`}>Filter</a>}
  toolbar={<a href="/countries.csv">Download CSV</a>}
/>
```

## Anatomy

```
div.dc-report-table
  Table                          the grid, or cards on a phone with narrowLayout="cards"
    name cell                    optional swatch, the name or its link, optional Badge
    share cell                   span.dc-report-share: a track and bar, then the share
    change cell                  a mark for the eye, words for a screen reader
  Pagination                     only when there are more than 15 rows
  div.dc-report-toolbar          the toolbar slot
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `caption` | `string` | | Required. Names the table; not shown. |
| `nameHeading`, `valueHeading` | `string` | | Required column headings. |
| `rows` | `ReportRow[]` | | Required. See below. |
| `denominator` | `number` | | Required. What each share is of. |
| `previousTitle` | `string \| null` | | Required. "previous 30 days"; `null` drops the change column. |
| `formatValue` | `(value: number) => string` | the number for the locale | Writes counts. |
| `secondHeading` | `string` | | Adds a second count column from `row.second`. |
| `extraColumns` | `{ id, label, sortable? }[]` | | Filled from each row's `extras`; sorted by `extraSort`. |
| `identifiers` | `boolean` | `false` | Names are identifiers: set in monospace. |
| `actions` | `(row) => ReactNode` | | A last column of per-row controls. |
| `toolbar` | `ReactNode` | | Controls for the whole table, after it. |
| `narrowLayout` | `"scroll" \| "cards"` | `"scroll"` | Passed to Table. |
| `className` | `string` | | |

`ReportRow`: `value` (unique key), `label`, `count`, `previous` (or `null`), and optionally `href`,
`series` (1 to 5, for a colour swatch), `second`, `tag`, `extras`, `extraSort`.

## Behaviour

- Rows start largest first. Sorting any column starts again from page one. Ties sort by name.
- A change is "Up 50% on previous 30 days" to a screen reader. A row with nothing before it says
  "New"; a row with no comparison shows a dash and "No comparison available".

- A row new on the previous period sorts as the largest change: first when descending, last when
  ascending, ties by name. Rows with no comparison sort below every percentage.
- `actions` controls know nothing of their row, so name each one with the row's label, for example
  `aria-label={`Open ${row.label}`}`. Table passes the same label (`rowLabel`) to a card's checkbox.
- Links in names (and in BarList) are underlined at rest in a quiet border colour, and take the
  text colour on hover and focus.

## Forced colours

The share's track and bar, and the swatch, are backgrounds. In forced colours each gets a
`CanvasText` border, and the bar fills with `CanvasText`. The series swatch becomes a hollow square
there and carries no series identity; the name beside it is what identifies the row.

## Departures

- "Filter to this" links and the CSV download are not part of the component. Use `actions` and
  `toolbar`; `href` still turns a name into a link.
- Sorting and paging stay inside the component; the page does not see them.
- The share and change words are translated library strings, and `previousTitle` is yours.
