import { useLocale } from "react-aria-components";
import { formatNumber, useStrings } from "../i18n/index.ts";
import { ChartFrame, type ChartFrameProps } from "./chart-frame.tsx";
import { shareText, topWithOthers } from "./states.ts";
import "./lists.css";

/** `href` makes the label a link, to wherever the product sends a row. */
export interface BarRow {
  label: string;
  value: number;
  href?: string;
}

export interface BarListProps extends Pick<ChartFrameProps, "empty" | "onRetry" | "message" | "headingLevel" | "className"> {
  /** Names the list's region and heads it. */
  title: string;
  /** Largest first. Past the top five, the rest are folded into one Others row. */
  rows: BarRow[];
  /** What every share is of: the whole range's count, not the sum of `rows`. */
  total: number;
  labelHeading: string;
  valueHeading: string;
  /** Writes a value with its unit. Defaults to the number for the active language. */
  formatValue?: (value: number) => string;
  /** Where the data stands. Defaults to `ready`; ready with no rows reads as empty. */
  status?: ChartFrameProps["status"];
  /** Just the list, with no frame, for several lists sharing one panel. */
  bare?: boolean;
  /** Rows left out of `rows`, by count and sum: they belong in Others too. */
  rest?: { rows: number; value: number };
  /** A link to the full report, after the list. */
  seeAll?: { href: string; label: string };
}

/**
 * A ranked list with a bar per row: the top five, then Others. Shares are of
 * `total` and read as counts when that total is small. The chart and its table
 * view are the same table, with and without the bars.
 */
export function BarList({
  title,
  rows,
  total,
  labelHeading,
  valueHeading,
  formatValue,
  status = "ready",
  bare = false,
  rest,
  seeAll,
  empty,
  onRetry,
  message,
  headingLevel,
  className,
}: BarListProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const frame = { title, empty, onRetry, message, headingLevel, className };

  if (!bare && status === "ready" && rows.length === 0) return <ChartFrame {...frame} status="empty" />;

  const { rows: top, others: folded } = topWithOthers(rows, (row) => row.value);
  const restRows = (folded?.rows ?? 0) + (rest?.rows ?? 0);
  const others = restRows > 0 ? { value: (folded?.value ?? 0) + (rest?.value ?? 0) } : null;
  const max = Math.max(1, ...top.map((row) => row.value));

  const table = (withBars: boolean) => (
    <table className="dc-bar-list">
      <caption className="dc-visually-hidden">{title}</caption>
      <thead>
        <tr>
          <th scope="col">{labelHeading}</th>
          <th scope="col" className="dc-bar-list-number">
            {valueHeading}
          </th>
          <th scope="col" className="dc-bar-list-number">
            {t("share")}
          </th>
        </tr>
      </thead>
      <tbody>
        {top.map((row, index) => (
          <tr key={`${index}:${row.label}`}>
            <th scope="row">
              {row.href ? (
                <a className="dc-bar-list-link" href={row.href}>
                  {row.label}
                </a>
              ) : (
                row.label
              )}
              {withBars ? (
                <span aria-hidden="true" className="dc-bar-list-track">
                  <span className="dc-bar-list-bar" style={{ inlineSize: `${(row.value / max) * 100}%` }} />
                </span>
              ) : null}
            </th>
            <td className="dc-bar-list-number">{write(row.value)}</td>
            <td className="dc-bar-list-number dc-bar-list-share">{shareText(row.value, total, t, locale)}</td>
          </tr>
        ))}
        {others ? (
          <tr className="dc-bar-list-others">
            <th scope="row">{t("others")}</th>
            <td className="dc-bar-list-number">{write(others.value)}</td>
            <td className="dc-bar-list-number dc-bar-list-share">{shareText(others.value, total, t, locale)}</td>
          </tr>
        ) : null}
      </tbody>
    </table>
  );

  const foot = seeAll ? (
    <p className="dc-bar-list-more">
      <a className="dc-bar-list-more-link" href={seeAll.href}>
        {seeAll.label}
      </a>
    </p>
  ) : null;

  if (bare) return table(true);
  return (
    <ChartFrame
      {...frame}
      status={status}
      table={
        <>
          {table(false)}
          {foot}
        </>
      }
    >
      {table(true)}
      {foot}
    </ChartFrame>
  );
}
