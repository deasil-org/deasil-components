import { LinePath } from "@visx/shape";
import { useId, useState } from "react";
import { ToggleButton, useLocale } from "react-aria-components";
import { formatNumber, useStrings, type StringKey } from "../i18n/index.ts";
import { Text } from "../typography/index.ts";
import { ChartFrame, type ChartFrameProps } from "./chart-frame.tsx";
import { clampPercent, Swatch } from "./line-parts.tsx";
import { SERIES_COLOURS } from "./multi-line-chart.tsx";
import { longestLabel, niceTicks, PLOT_HEIGHT, PLOT_WIDTH, seriesColour, xPercent, yPercent } from "./plot.ts";
import { bucketText } from "./states.ts";
import { useInspect } from "./use-inspect.ts";
import "./charts.css";
import "./retention.css";

type Strings = (key: StringKey, values?: Record<string, string | number>) => string;

/** How many came in `week` (a cohort is the week starting on that ISO date), and how many were still around `offset` weeks on. */
export interface Cohort {
  /** The cohort: the ISO date its week starts on, in UTC. */
  week: string;
  /** Weeks after the cohort's first. Week 0 is the cohort's size. */
  offset: number;
  count: number;
}

export interface CohortCell {
  count: number;
  /** How many were in the cohort: its week 0 count. */
  cohortSize: number;
  /** Of the cohort's size, from 0 to 1. */
  share: number;
  percent: number;
}

export interface CohortGrid {
  weeks: string[];
  offsets: number[];
  cell: (week: string, offset: number) => CohortCell | null;
}

const WEEK_MS = 7 * 86_400_000;

/**
 * The cohorts as a source sends them, read as a grid of week × weeks later.
 *
 * A source sends no row for a week nobody came back in, so a missing cell is
 * one of two different facts: "nobody came back" or "this cohort is not that
 * old yet", and printing 0% for the second is simply wrong. Given today, the
 * grid tells them apart: a week that has begun (cohorts are weeks starting on
 * the date they are named by, in UTC) reads 0%, and one still to come stays
 * missing. Without today it cannot, and every missing cell stays missing.
 */
export function cohortGrid(cohorts: Cohort[], now?: Date): CohortGrid {
  const weeks = [...new Set(cohorts.map((row) => row.week))].sort();
  // Every week from 0 to the latest anyone reached, so a week nobody came back
  // in still has its column.
  const latest = Math.max(0, ...cohorts.map((row) => row.offset));
  const offsets = Array.from({ length: latest + 1 }, (_, i) => i);

  const byKey = new Map(cohorts.map((row) => [`${row.week}:${row.offset}`, row]));
  const sizeOf = new Map(weeks.map((week) => [week, byKey.get(`${week}:0`)?.count ?? 0]));
  const reached = (week: string, offset: number) =>
    now !== undefined && Date.parse(`${week}T00:00:00Z`) + offset * WEEK_MS <= now.getTime();

  return {
    weeks,
    offsets,
    cell(week, offset) {
      const row = byKey.get(`${week}:${offset}`);
      if (!row && !reached(week, offset)) return null;

      const count = row?.count ?? 0;
      const size = sizeOf.get(week) ?? 0;
      const share = size === 0 ? 0 : count / size;
      return { count, cohortSize: size, share, percent: Math.round(share * 100) };
    },
  };
}

export interface RetentionLine {
  value: string;
  label: string;
  // One per offset in `offsets`, null where the cohort has no figure.
  points: (CohortCell | null)[];
}

/**
 * The cohorts the chart draws: the five most recent that have any week after
 * their first, each over weeks 1 onwards. Week 0 is left out of the drawing
 * because it is 100% for every cohort by definition: it says nothing, and it
 * would stretch the scale so far that the weeks people actually compare are
 * squeezed against the floor. The table keeps it.
 */
export function retentionLines(
  cohorts: Cohort[],
  strings: Strings,
  locale: string,
  now?: Date,
): { lines: RetentionLine[]; offsets: number[]; total: number; grid: CohortGrid } {
  const grid = cohortGrid(cohorts, now);
  const later = grid.offsets.filter((offset) => offset > 0);
  const drawn = grid.weeks.filter((week) => later.some((offset) => grid.cell(week, offset) !== null)).slice(-SERIES_COLOURS);
  const last = Math.max(0, ...drawn.flatMap((week) => later.filter((offset) => grid.cell(week, offset) !== null)));
  // Every week from 1 to the last one drawn, so a week nobody has a row for
  // still takes its place on the axis rather than closing the gap.
  const offsets = Array.from({ length: last }, (_, i) => i + 1);
  return {
    lines: drawn.map((week) => ({
      value: week,
      label: bucketText(week, "week", strings, locale),
      points: offsets.map((offset) => grid.cell(week, offset)),
    })),
    offsets,
    total: grid.weeks.length,
    grid,
  };
}

/** The share's place in a quarter-step scale, for the table's shading: 0 for nobody back, 4 for all. */
function stepOf(share: number): number {
  return share <= 0 ? 0 : Math.min(4, Math.ceil(share * 4));
}

export interface RetentionChartProps extends Pick<ChartFrameProps, "empty" | "onRetry" | "message" | "headingLevel" | "className"> {
  /** Names the chart's region and heads it. */
  title: string;
  /** How many each weekly cohort had, and how many came back in each later week. */
  cohorts: Cohort[];
  /** Today, to tell a week nobody came back in from one not reached yet (see `cohortGrid`). */
  now?: Date;
  /** Names the horizontal axis. Defaults to "Weeks since the cohort began". */
  axisTitle?: string;
  /** Where the data stands. Defaults to `ready`. */
  status?: ChartFrameProps["status"];
}

/**
 * Weekly cohort retention as one line per cohort over the weeks since its
 * first. Lines rather than a shaded grid: the question a cohort chart answers
 * is how quickly people stop coming back and whether newer cohorts hold on
 * better than older ones, and that is a shape over time, which a line shows
 * and a heat scale hides behind colour steps that are hard to compare. Lines
 * also keep colour from being the only signal: the legend names each cohort
 * and the tooltip and table print every figure. The cap at five follows the
 * fixed categorical order; older cohorts stay in the table, and the chart says
 * how many there are. The table is a grid of every cohort by week, each cell a
 * figure in text with a quiet shade behind it.
 */
export function RetentionChart({
  title,
  cohorts,
  now,
  axisTitle,
  status = "ready",
  empty,
  onRetry,
  message,
  headingLevel,
  className,
}: RetentionChartProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const legendId = useId();
  const hintId = useId();
  // In the page only, as on the other charts: a reload shows every cohort again.
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const frame = { title, empty, onRetry, message, headingLevel, className };
  const percentOf = (share: number) => formatNumber(share, locale, { style: "percent", maximumFractionDigits: 0 });

  const { lines, offsets, total, grid } = retentionLines(cohorts, t, locale, now);
  const visible = lines.filter((line) => !hidden.has(line.value));
  // The scale follows the cohorts shown, so one strong cohort hidden lets the
  // rest spread out; shares never pass 100%, so neither does the top.
  const ticks = niceTicks(Math.max(0, ...visible.flatMap((line) => line.points.map((cell) => (cell ? cell.share * 100 : 0)))));
  const top = ticks[2];
  const left = (index: number) => xPercent(index, offsets.length);
  const xAt = (index: number) => (left(index) / 100) * PLOT_WIDTH;
  // The crosshair stops only at weeks a shown cohort has a figure for.
  const known = offsets.flatMap((_, index) => (visible.some((line) => line.points[index]) ? [index] : []));
  const { active, canvasRef, svgProps } = useInspect(known, xAt);

  if (status !== "ready" && status !== "partial") return <ChartFrame {...frame} status={status} />;
  if (lines.length === 0) return <ChartFrame {...frame} status="empty" empty={empty ?? { title: t("retentionNone") }} />;

  const seriesOf = (line: RetentionLine) => lines.indexOf(line);
  const toggle = (value: string) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else if (visible.length > 1) next.add(value);
      return next;
    });

  const cellText = (cell: CohortCell) => t("retentionCell", { percent: percentOf(cell.share), count: cell.count, size: cell.cohortSize });
  const summary = [...visible]
    .reverse()
    .map((line) => {
      const found = line.points.flatMap((cell, i) => (cell ? [{ cell, offset: offsets[i]! }] : []));
      const first = found[0]!;
      const latest = found[found.length - 1]!;
      const head = { cohort: line.label, percent: percentOf(first.cell.share), week: first.offset };
      return latest === first
        ? t("retentionCohortFirst", head)
        : t("retentionCohortLatest", { ...head, latest: percentOf(latest.cell.share), latestWeek: latest.offset });
    })
    .join(" ");

  const rows =
    active === null
      ? []
      : visible
          .map((line) => ({ line, n: seriesOf(line), cell: line.points[active] ?? null }))
          .filter((row): row is { line: RetentionLine; n: number; cell: CohortCell } => row.cell !== null)
          .sort((a, b) => b.cell.share - a.cell.share || a.n - b.n);
  const when = active === null ? "" : t("retentionWeek", { week: offsets[active]! });
  const tickText = (tick: number) => percentOf(tick / 100);
  const activeX = active === null ? 0 : xAt(active);
  const yOf = (cell: CohortCell | null) => (clampPercent((cell?.share ?? 0) * 100, top) / 100) * PLOT_HEIGHT;

  const table = (
    <table className="dc-chart-data-table dc-retention-table">
      <caption className="dc-visually-hidden">{title}</caption>
      <thead>
        <tr>
          <th scope="col">{t("retentionCohort")}</th>
          {grid.offsets.map((offset) => (
            <th scope="col" className="dc-chart-numeric" key={offset}>
              {t("retentionWeekColumn", { week: offset })}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.weeks.map((week) => (
          <tr key={week}>
            <th scope="row">{bucketText(week, "week", t, locale)}</th>
            {grid.offsets.map((offset) => {
              const cell = grid.cell(week, offset);
              // The figure is text in every cell: the shade is a second cue, and
              // is dropped under forced colours.
              return cell === null ? (
                <td className="dc-chart-numeric" key={offset}>
                  <span aria-hidden="true">—</span>
                  <span className="dc-visually-hidden">{t("retentionNotReached")}</span>
                </td>
              ) : (
                <td className="dc-chart-numeric" key={offset} data-step={stepOf(cell.share)}>
                  <span className="dc-retention-percent">{percentOf(cell.share)}</span>
                  <span className="dc-retention-count">{t("shareOf", { count: cell.count, total: cell.cohortSize })}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <ChartFrame {...frame} status={status} table={table}>
      <div className="dc-chart-plot">
        <ul className="dc-chart-y-labels" aria-hidden="true" data-longest={longestLabel(ticks.map(tickText))}>
          {[...ticks].reverse().map((tick) => (
            <li key={tick} style={{ top: `${yPercent(tick, top)}%` }}>
              {tickText(tick)}
            </li>
          ))}
        </ul>
        <div className="dc-chart-canvas" ref={canvasRef}>
          <svg
            className="dc-chart-svg"
            viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={t("retentionSummary", { cohorts: summary })}
            aria-describedby={`${hintId} ${legendId}`}
            {...svgProps}
          >
            {ticks.map((tick) => {
              const y = (clampPercent(tick, top) / 100) * PLOT_HEIGHT;
              return <line key={tick} className="dc-chart-gridline" x1={0} x2={PLOT_WIDTH} y1={y} y2={y} />;
            })}
            {active !== null ? <line className="dc-chart-crosshair" x1={activeX} x2={activeX} y1={0} y2={PLOT_HEIGHT} /> : null}
            {visible.map((line) => (
              <LinePath<CohortCell | null>
                key={line.value}
                className="dc-chart-series dc-chart-line"
                data-series={seriesOf(line) + 1}
                data={line.points}
                x={(_, index) => xAt(index)}
                y={yOf}
                // A week without a row breaks the line, as the table prints a dash.
                defined={(cell) => cell !== null}
                style={{ stroke: seriesColour(seriesOf(line)) }}
              />
            ))}
          </svg>
          {/* A dot on every figure: a cohort chart has a dozen weeks at most,
              and a cohort with one week back has no line to show otherwise.
              Dots in HTML, so they stay round however the drawing stretches. */}
          {visible.map((line) =>
            line.points.map((cell, index) =>
              cell === null ? null : (
                <span
                  key={`${line.value}-${offsets[index]}`}
                  className={`dc-chart-point ${index === active ? "dc-chart-point-active" : "dc-chart-point-hollow"}`}
                  style={{ left: `${left(index)}%`, top: `${clampPercent(cell.share * 100, top)}%`, color: seriesColour(seriesOf(line)) }}
                  aria-hidden="true"
                />
              ),
            ),
          )}
          <div
            className="dc-chart-tooltip"
            role="status"
            data-open={active !== null ? true : undefined}
            data-side={activeX > PLOT_WIDTH / 2 ? "left" : "right"}
            style={active !== null ? { left: `${(activeX / PLOT_WIDTH) * 100}%` } : undefined}
          >
            {active !== null ? (
              <>
                <p className="dc-chart-tooltip-day" aria-hidden="true">
                  {when}
                </p>
                <ul className="dc-chart-tooltip-rows" aria-hidden="true">
                  {rows.map(({ line, n, cell }) => (
                    <li key={line.value}>
                      <Swatch series={n} />
                      <span>{line.label}</span>
                      <span className="dc-chart-tooltip-value">{cellText(cell)}</span>
                    </li>
                  ))}
                </ul>
                <span className="dc-visually-hidden">
                  {t("tooltipRows", { when, rows: rows.map(({ line, cell }) => `${line.label} ${cellText(cell)}`).join(", ") })}
                </span>
              </>
            ) : null}
          </div>
        </div>
        <span id={hintId} className="dc-visually-hidden">
          {t("inspectHint")}
        </span>
        <ul className="dc-retention-x-ticks" aria-hidden="true">
          {offsets.map((offset, index) => (
            <li key={offset} style={{ left: `${left(index)}%` }}>
              {offset}
            </li>
          ))}
        </ul>
        <p className="dc-retention-x-title" aria-hidden="true">
          {axisTitle ?? t("retentionAxis")}
        </p>
      </div>
      {/* A legend even for one cohort: the title says what is drawn, not
          which week's cohort it is. */}
      <ul className="dc-chart-legend" id={legendId} aria-label={t("chartLegend", { title })}>
        {lines.map((line) => {
          const on = !hidden.has(line.value);
          return (
            <li key={line.value}>
              <ToggleButton className="dc-chart-legend-button" isSelected={on} isDisabled={on && visible.length === 1} onChange={() => toggle(line.value)}>
                <Swatch series={seriesOf(line)} />
                {line.label}
              </ToggleButton>
            </li>
          );
        })}
      </ul>
      {total > lines.length ? (
        <Text size="sm" muted>
          {lines.length === 1 ? t("retentionCappedOne", { total }) : t("retentionCappedMany", { count: lines.length, total })}
        </Text>
      ) : null}
    </ChartFrame>
  );
}
