import { useState, type ReactNode } from "react";
import { useLocale } from "react-aria-components";
import { Badge } from "../badge/index.ts";
import { formatNumber, useStrings } from "../i18n/index.ts";
import { Pagination, Table, usePages, type TableColumn, type TableProps, type TableSort } from "../table/index.ts";
import { seriesColour } from "./plot.ts";
import { shareText } from "./states.ts";
import "./lists.css";

export interface ReportRow {
  /** Identifies the row; unique in the table. */
  value: string;
  label: string;
  count: number;
  /** The previous period's count, or null when there is no previous period. */
  previous: number | null;
  /** Makes the name a link. */
  href?: string;
  /** The row's place in a trend drawn elsewhere, 1 to 5, for its colour swatch. */
  series?: number;
  /** A second count beside the first, or null when unknown. */
  second?: number | null;
  /** A word after the name, in a badge. */
  tag?: string;
  /** What each extra column shows for this row, by column id. */
  extras?: Record<string, ReactNode>;
  /** What a sortable extra column sorts this row by, by column id; null or missing sorts last. */
  extraSort?: Record<string, number | null>;
}

/** A column after the counts, filled from each row's `extras`. */
export interface ExtraColumn {
  id: string;
  label: string;
  sortable?: boolean;
}

export interface ReportTableProps extends Pick<TableProps<ReportRow>, "narrowLayout" | "className"> {
  /** Names the table for assistive technology. It is not shown. */
  caption: string;
  nameHeading: string;
  valueHeading: string;
  rows: ReportRow[];
  /** What each share is of. */
  denominator: number;
  /** Names the previous period, such as "previous 30 days", or null to leave the change column out. */
  previousTitle: string | null;
  /** Writes a count with its unit. Defaults to the number for the active language. */
  formatValue?: (value: number) => string;
  /** The heading of a second count column, shown only when given. */
  secondHeading?: string;
  extraColumns?: ExtraColumn[];
  /** Names are identifiers, such as event names: set in monospace. */
  identifiers?: boolean;
  /** Per-row controls, in a last column. */
  actions?: (row: ReportRow) => ReactNode;
  /** Controls for the whole table, after it: an export, a filter. */
  toolbar?: ReactNode;
}

type Compared = Pick<ReportRow, "count" | "previous">;

function changeOf(row: Compared): number | null {
  return row.previous && row.previous > 0 ? Math.round(((row.count - row.previous) / row.previous) * 100) : null;
}

// The change on the previous period: a mark for the eye and words for a screen
// reader. "New" when there was nothing before, rather than an infinite
// percentage, and a dash when nothing compares.
function Change({ row, previousTitle }: { row: Compared; previousTitle: string }) {
  const t = useStrings();
  const { locale } = useLocale();
  if (row.previous === null || (row.previous === 0 && row.count === 0)) {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="dc-visually-hidden">{t("noComparison")}</span>
      </>
    );
  }
  if (row.previous === 0) {
    return (
      <span className="dc-report-change" data-direction="up">
        <span aria-hidden="true">{t("changeNew")}</span>
        <span className="dc-visually-hidden">{t("changeNewSince", { previous: previousTitle })}</span>
      </span>
    );
  }
  // Safe: previous is a positive number here, so a change exists.
  const change = changeOf(row)!;
  const direction = change > 0 ? "up" : change < 0 ? "down" : "flat";
  const percent = formatNumber(Math.abs(change) / 100, locale, { style: "percent", maximumFractionDigits: 0 });
  const spoken = direction === "flat" ? "changeSame" : direction === "up" ? "changeUp" : "changeDown";
  return (
    <span className="dc-report-change" data-direction={direction}>
      <span aria-hidden="true">
        {direction === "up" ? "▲" : direction === "down" ? "▼" : "="} {percent}
      </span>
      <span className="dc-visually-hidden">{t(spoken, { change: percent, previous: previousTitle })}</span>
    </span>
  );
}

const SORTERS: Record<string, (a: ReportRow, b: ReportRow, locale: string) => number> = {
  name: (a, b, locale) => a.label.localeCompare(b.label, locale),
  count: (a, b) => a.count - b.count,
  second: (a, b) => (a.second ?? -1) - (b.second ?? -1),
  share: (a, b) => a.count - b.count,
  // A row new on the previous period has no percentage; it counts as the largest change.
  change: (a, b) => {
    const rank = (row: ReportRow) => changeOf(row) ?? (row.previous === 0 && row.count > 0 ? Infinity : -Infinity);
    const [x, y] = [rank(a), rank(b)];
    return x === y ? 0 : x - y;
  },
};

const EXTRA = "extra:";

/**
 * A report table: every row with its share of the whole and its change on the
 * previous period, a short bar beside each share, and the name as a link when
 * the row has one. Sorting and paging are the table's own. It is a library
 * Table, so a phone-width screen scrolls it or shows cards as `narrowLayout`
 * says. Per-row and whole-table controls come in through `actions` and
 * `toolbar`.
 */
export function ReportTable({
  caption,
  nameHeading,
  valueHeading,
  rows,
  denominator,
  previousTitle,
  formatValue,
  secondHeading,
  extraColumns = [],
  identifiers = false,
  actions,
  toolbar,
  narrowLayout,
  className,
}: ReportTableProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const [sort, setSort] = useState<TableSort>({ column: "count", direction: "descending" });
  const max = Math.max(1, ...rows.map((row) => row.count));

  const sorted = [...rows].sort((a, b) => {
    const extra = sort.column.startsWith(EXTRA) ? sort.column.slice(EXTRA.length) : null;
    const order = extra
      ? (a.extraSort?.[extra] ?? -Infinity) - (b.extraSort?.[extra] ?? -Infinity)
      : (SORTERS[sort.column]?.(a, b, locale) ?? 0);
    return (sort.direction === "ascending" ? order : -order) || a.label.localeCompare(b.label, locale);
  });
  // A new order starts again from its first page.
  const pages = usePages(sorted);
  const sortBy = (next: TableSort) => {
    setSort(next);
    pages.onPageChange(1);
  };

  const columns: TableColumn[] = [
    { id: "name", label: nameHeading, sortable: true },
    { id: "count", label: valueHeading, numeric: true, sortable: true },
    ...(secondHeading ? [{ id: "second", label: secondHeading, numeric: true, sortable: true }] : []),
    { id: "share", label: t("share"), numeric: true, sortable: true },
    ...(previousTitle ? [{ id: "change", label: t("versus", { previous: previousTitle }), numeric: true, sortable: true }] : []),
    ...extraColumns.map((column) => ({ id: `${EXTRA}${column.id}`, label: column.label, numeric: true, sortable: column.sortable === true })),
    ...(actions ? [{ id: "actions", label: t("actions") }] : []),
  ];

  const cell = (row: ReportRow, column: string): ReactNode => {
    if (column === "name") {
      const label = <span className={identifiers ? "dc-report-mono" : undefined}>{row.label}</span>;
      return (
        <span className="dc-report-name">
          {row.series ? (
            <span className="dc-report-swatch" style={{ background: seriesColour(row.series - 1) }} aria-hidden="true" />
          ) : null}
          {row.href ? (
            <a className="dc-report-link" href={row.href}>
              {label}
            </a>
          ) : (
            label
          )}
          {row.tag ? <Badge>{row.tag}</Badge> : null}
        </span>
      );
    }
    if (column.startsWith(EXTRA)) return row.extras?.[column.slice(EXTRA.length)] ?? "—";
    if (column === "count") return write(row.count);
    if (column === "second") {
      return row.second === null || row.second === undefined ? (
        <>
          <span aria-hidden="true">—</span>
          <span className="dc-visually-hidden">{t("notKnown")}</span>
        </>
      ) : (
        write(row.second)
      );
    }
    if (column === "share") {
      // Sized against the largest row, beside the share it draws.
      return (
        <span className="dc-report-share">
          <span className="dc-report-track" aria-hidden="true">
            <span className="dc-report-bar" style={{ inlineSize: `${(row.count / max) * 100}%` }} />
          </span>
          {shareText(row.count, denominator, t, locale)}
        </span>
      );
    }
    if (column === "actions") return actions?.(row);
    return <Change row={row} previousTitle={previousTitle ?? ""} />;
  };

  return (
    <div className={className ? `dc-report-table ${className}` : "dc-report-table"}>
      <Table<ReportRow>
        caption={caption}
        captionHidden
        columns={columns}
        rows={pages.rows}
        rowKey={(row) => row.value}
        rowLabel={(row) => row.label}
        cell={cell}
        sort={sort}
        onSortChange={sortBy}
        narrowLayout={narrowLayout}
      />
      <Pagination aria-label={t("pagesOf", { list: caption })} {...pages} />
      {toolbar ? <div className="dc-report-toolbar">{toolbar}</div> : null}
    </div>
  );
}
