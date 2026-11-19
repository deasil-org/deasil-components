# Table and Pagination

`Table` is a data table on React Aria's grid: arrow-key movement between cells, sortable headers
that announce their order through `aria-sort`, optional row selection, and the first column as
each row's header. `Pagination` and `usePages` page a long list of rows.

```tsx
import { Pagination, Table, usePages } from "deasil-components";

const pages = usePages(rows, 15);

<Table
  caption="Top pages"
  columns={[
    { id: "path", label: "Page", sortable: true },
    { id: "views", label: "Views", numeric: true, sortable: true },
  ]}
  rows={pages.rows}
  rowKey={(row) => row.id}
  cell={(row, column) => row[column]}
  sort={sort}
  onSortChange={setSort}
  selectionMode="multiple"
  narrowLayout="cards"
/>
<Pagination aria-label="Pages of results" {...pages} />
```

## Anatomy

```
.dc-table-wrap                       data-layout="scroll" | "cards"
  .dc-table-caption                  or .dc-visually-hidden with captionHidden
  scroll layout:
  .dc-table-scroll                   role=region, tabindex=0, labelled by the caption; overflow-x: auto
    .dc-table                        role=grid; data-sticky-header, data-selectable
      .dc-table-column               th; aria-sort when sorted; data-row-header, data-numeric
        .dc-table-column-label > .dc-table-sort-icon
      .dc-table-row                  data-selected, data-hovered, data-focus-visible
        .dc-table-cell               data-row-header, data-numeric
        .dc-table-select             the checkbox column, when selectionMode is set
  cards layout:
  .dc-table-controls                 select all, and .dc-table-sort (a Select and a toggle)
  ul.dc-table-cards                  labelled by the caption
    li.dc-table-card                 data-selected
      dl.dc-table-card-fields > .dc-table-card-field > dt (column label), dd (value)

.dc-pagination                       nav
  .dc-pagination-place               "Page 2 of 5", aria-live polite
  .dc-pagination-buttons > .dc-button (previous, next)
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `caption` | `string` | | Required. Names the table and the card list. |
| `captionHidden` | `boolean` | `false` | Keeps the caption for assistive technology only. |
| `columns` | `{ id; label; numeric?; sortable? }[]` | | Required. The first is the row header. |
| `rows` | `T[]` | | Required. |
| `rowKey` | `(row) => string` | | Required. |
| `cell` | `(row, columnId) => ReactNode` | | Required. |
| `sort`, `onSortChange` | `{ column; direction }` | | Controlled sorting. Sorting the rows is the caller's job. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | `"none"` | Adds a checkbox to every row. |
| `selectedKeys`, `defaultSelectedKeys`, `onSelectionChange` | React Aria's `Selection` | | Selection is kept across the table and cards layouts. |
| `rowLabel` | `(row) => string` | the first value, when text | Names a row's checkbox on a card. |
| `stickyHeader` | `boolean` | `true` | See below. |
| `narrowLayout` | `"scroll" \| "cards"` | `"scroll"` | What a screen of 600px or less does. |
| `className` | `string` | | Added to `.dc-table-wrap`. |

`usePages(rows, pageSize = PAGE_SIZE)` (`PAGE_SIZE` is exported, and is 15) returns `{ rows, page, pages, pageSize, total, onPageChange }`. `Pagination`
takes `aria-label` (required, as on every named group), `page`, `pages` and `onPageChange`, so `{...pages}` fits, and renders nothing
when there is one page.

## Variants

- **Scroll** (default). The table keeps its table semantics at every width. At phone width it
  scrolls inside `.dc-table-scroll`, a focusable, labelled box, so a keyboard can scroll it and
  nothing else on the page moves sideways. The first column is `position: sticky`; with selection,
  the checkbox column is fixed and the first column sits beside it.
- **Cards** (`narrowLayout="cards"`). At 600px and narrower the table is swapped, in the render,
  for a list: each row is a list item holding a definition list, the column's `label` as the term
  and the cell as its definition. On the server and while hydrating the table renders, then it
  switches. With selection each card has a checkbox named "Select" plus the row's name, and "Select
  all" sits above the cards. If any column is `sortable`, a small control above the cards offers a
  Select of those columns and a toggle for descending order.
- **Sticky header.** The header row is sticky inside the scroll box, and the corner cell, which is
  both in the fixed column and in the header, stays above both. It only shows while the box is
  shorter than the table, so give `className` a `max-block-size`.
- **Empty.** With no rows the table shows "No data" in the active language.

**Surface.** The cells are not painted, so a table shows the surface it sits on, such as a card on
the raised surface. Only the cells that stay put while the rest scrolls under them, the first column
and a sticky header, are painted, in `--dc-color-surface`. A container on another surface sets
`--dc-color-surface` on itself (see [Styling options](../styling-options.md)), and those cells follow.

Rows under the pointer use the raised surface, selected rows the accent-soft pair. In forced-colours
mode a selected row is `Highlight` with `HighlightText`, and focus rings are drawn in `CanvasText`.
Rows and sortable headers reach `--dc-touch-target` under `(pointer: coarse)`, and so do the
checkboxes and buttons.

## Departures

- The sort arrow is an icon, drawn from the column's sort direction, and not a character in CSS.
- Cards are a separate render, chosen by `useIsNarrow`, not a restyle of the table's display, which
  would strip its table semantics.
- Row selection, sticky header and the sideways-scrolling box are new.
- Pagination shows "Page x of y" in the active language and uses icon buttons named by
  `previousPage` and `nextPage`, so a long translation cannot widen it.
