import { LinePath } from "@visx/shape";
import { useId, useState } from "react";
import { ToggleButton, useLocale } from "react-aria-components";
import { formatNumber, useStrings } from "../i18n/index.ts";
import { ChartFrame, type ChartFrameProps } from "./chart-frame.tsx";
import { clampPercent, sanitise, Swatch, YLabels } from "./line-parts.tsx";
import { niceTicks, PLOT_HEIGHT, PLOT_WIDTH, seriesColour, xPercent } from "./plot.ts";
import { bucketText, chartMode, touchesPartial, type Bucket, type Point } from "./states.ts";
import { useInspect } from "./use-inspect.ts";
import "./charts.css";

/** The categorical colours, in their fixed order: chart-1 to chart-5. */
export const SERIES_COLOURS = 5;

export type MultiLine = { value: string; label: string; points: Point[] };
export type MultiSeries = { bucket: Bucket; lines: MultiLine[] };

// Everything beyond the five, as one line.
const OTHER = "\u0000other";

export interface MultiLineChartProps extends Pick<ChartFrameProps, "empty" | "onRetry" | "message" | "headingLevel" | "className"> {
  /** Names the chart's region and heads it. */
  title: string;
  /**
   * The lines, which share their buckets: the first line's labels name them.
   * Only the first five are drawn as series, in the order given.
   */
  series: MultiSeries;
  /**
   * Writes a value with its unit in the product's language, such as
   * "1 234 visiteurs". Defaults to the number written for the active language.
   */
  formatValue?: (value: number) => string;
  /** Where the data stands. Defaults to `ready`. */
  status?: ChartFrameProps["status"];
  /**
   * Everything beyond the five lines, drawn dashed in the muted colour rather
   * than a sixth hue.
   */
  other?: { label: string; points: Point[] };
  /** What the drawing says to a screen reader, when totals over the range would mislead. */
  description?: string;
}

/**
 * Up to five series over time, in the fixed categorical order: each line keeps
 * the colour of its place in the order the caller gives, so a table sorted
 * differently never repaints one. A legend names them with each line's style
 * as well as its colour, and each entry hides or shows its line, so one large
 * line need not flatten the rest: the scale follows the lines shown. A
 * crosshair names every shown line's figure at the point under the pointer, a
 * tap or the arrow keys, largest first.
 */
export function MultiLineChart({
  title,
  series,
  formatValue,
  status = "ready",
  other,
  description,
  empty,
  onRetry,
  message,
  headingLevel,
  className,
}: MultiLineChartProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const legendId = useId();
  const hintId = useId();
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const frame = { title, empty, onRetry, message, headingLevel, className };
  // In the page only: a reload shows every line again.
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());

  const lines: MultiLine[] = [
    ...series.lines.slice(0, SERIES_COLOURS),
    ...(other ? [{ value: OTHER, label: other.label, points: other.points }] : []),
  ].map((line) => ({ ...line, points: sanitise(line.points) }));
  const seriesOf = (line: MultiLine) => (line.value === OTHER ? SERIES_COLOURS : lines.indexOf(line));
  // The chart stays mounted when new lines arrive, so what was hidden is read
  // against the lines it has now: values no longer drawn are ignored, and if
  // every line now drawn was hidden, they all show again rather than leave an
  // empty chart.
  const everyHidden = lines.length > 0 && lines.every((line) => hidden.has(line.value));
  const isShown = (line: MultiLine) => everyHidden || !hidden.has(line.value);
  const visible = lines.filter(isShown);
  const labels = lines[0]?.points ?? [];
  // A bucket counts as known when any line has a figure for it; the chart's
  // mode (empty, single, few, many) follows from those, as LineChart's does.
  const presence = labels.map((point, index) => ({
    label: point.label,
    value: lines.some((line) => line.points[index]?.value != null) ? 1 : null,
  }));
  const mode = chartMode(presence);
  const allKnown = presence.flatMap((point, index) => (point.value === null ? [] : [index]));
  // The crosshair stops only where a shown line has a figure.
  const shownKnown = allKnown.filter((index) => visible.some((line) => line.points[index]?.value != null));
  const known = shownKnown.length > 0 ? shownKnown : allKnown;

  const ticks = niceTicks(Math.max(0, ...visible.flatMap((line) => line.points.map((point) => point.value ?? 0))));
  const top = ticks[2];
  const left = (index: number) => xPercent(index, labels.length);
  const xAt = (index: number) => (left(index) / 100) * PLOT_WIDTH;
  const yOf = (point: Point) => (clampPercent(point.value ?? 0, top) / 100) * PLOT_HEIGHT;
  const { active, canvasRef, svgProps } = useInspect(known, xAt);

  // The last line shown stays: a chart is never emptied from its own legend.
  const toggle = (value: string) =>
    setHidden((current) => {
      const next = new Set(everyHidden ? [] : [...current].filter((each) => lines.some((line) => line.value === each)));
      if (next.has(value)) next.delete(value);
      else if (visible.length > 1) next.add(value);
      return next;
    });

  if (status !== "ready" && status !== "partial") return <ChartFrame {...frame} status={status} />;
  if (mode === "empty") return <ChartFrame {...frame} status="empty" />;

  const figure = (value: number | null) => (value === null ? t("noData") : write(value));
  const whenOf = (index: number) => bucketText(labels[index]!.label, series.bucket, t, locale, labels[index]!.partial);

  const table = (
    <table className="dc-chart-data-table">
      <caption className="dc-visually-hidden">{title}</caption>
      <thead>
        <tr>
          <th scope="col">{t("date")}</th>
          {lines.map((line) => (
            <th scope="col" className="dc-chart-numeric" key={line.value}>
              {line.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {labels.map((point, index) => (
          <tr key={index}>
            <th scope="row">{whenOf(index)}</th>
            {lines.map((line) => (
              <td className="dc-chart-numeric" key={line.value}>
                {figure(line.points[index]?.value ?? null)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (mode === "single") {
    const index = known[0]!;
    return (
      <ChartFrame {...frame} status={status} table={table}>
        <ul className="dc-chart-single-list">
          {lines.map((line) => (
            <li key={line.value}>
              <Swatch series={seriesOf(line)} />
              {t("singleLine", { label: line.label, value: figure(line.points[index]?.value ?? null), day: whenOf(index) })}
            </li>
          ))}
        </ul>
      </ChartFrame>
    );
  }

  const spokenTotals = visible
    .map((line) => `${line.label} ${write(line.points.reduce((sum, point) => sum + (point.value ?? 0), 0))}`)
    .join(", ");
  const rows =
    active === null
      ? []
      : visible
          .map((line) => ({ line, n: seriesOf(line), value: line.points[active]?.value ?? null }))
          .filter((row): row is { line: MultiLine; n: number; value: number } => row.value !== null)
          .sort((a, b) => b.value - a.value || a.n - b.n);
  const when = active === null ? "" : whenOf(active);
  const activeX = active === null ? 0 : xAt(active);

  return (
    <ChartFrame {...frame} status={status} table={table}>
      <div className="dc-chart-plot">
        <YLabels ticks={ticks} top={top} />
        <div className="dc-chart-canvas" ref={canvasRef}>
          <svg
            className="dc-chart-svg"
            viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={description ?? t("linesTotal", { title, totals: spokenTotals })}
            aria-describedby={lines.length > 1 ? `${hintId} ${legendId}` : hintId}
            {...svgProps}
          >
            {ticks.map((tick) => {
              const y = (clampPercent(tick, top) / 100) * PLOT_HEIGHT;
              return <line key={tick} className="dc-chart-gridline" x1={0} x2={PLOT_WIDTH} y1={y} y2={y} />;
            })}
            {active !== null ? <line className="dc-chart-crosshair" x1={activeX} x2={activeX} y1={0} y2={PLOT_HEIGHT} /> : null}
            {visible.map((line) => {
              const n = seriesOf(line);
              const common = { data: line.points, x: (_: Point, index: number) => xAt(index), y: yOf, style: { stroke: seriesColour(n) } };
              return (
                <g key={line.value}>
                  <LinePath<Point>
                    {...common}
                    className="dc-chart-series dc-chart-line"
                    data-series={n < SERIES_COLOURS ? n + 1 : "other"}
                    defined={(point) => point.value !== null && !point.partial}
                  />
                  {/* Dashed into a partial bucket, as LineChart draws it. */}
                  {line.points.some((point) => point.partial) ? (
                    <LinePath<Point>
                      {...common}
                      className="dc-chart-series dc-chart-line dc-chart-partial"
                      data-series={n < SERIES_COLOURS ? n + 1 : "other"}
                      defined={(point, index) => point.value !== null && touchesPartial(line.points, index)}
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>
          {/* Dots in HTML, so they stay round however the drawing stretches. */}
          {visible.map((line) =>
            line.points.map((point, index) =>
              point.value === null || (!point.partial && mode !== "few") ? null : (
                <span
                  key={`${line.value}-${index}`}
                  className={`dc-chart-point ${point.partial ? "dc-chart-point-partial" : "dc-chart-point-hollow"}`}
                  style={{ left: `${left(index)}%`, top: `${clampPercent(point.value, top)}%`, color: seriesColour(seriesOf(line)) }}
                  aria-hidden="true"
                />
              ),
            ),
          )}
          {active !== null
            ? visible.map((line) =>
                line.points[active]?.value != null ? (
                  <span
                    key={`active-${line.value}`}
                    className="dc-chart-point dc-chart-point-active"
                    style={{ left: `${left(active)}%`, top: `${clampPercent(line.points[active]!.value!, top)}%`, color: seriesColour(seriesOf(line)) }}
                    aria-hidden="true"
                  />
                ) : null,
              )
            : null}
          {/* A polite live region, not aria-activedescendant: the plot is one
              image-role element with no addressable points, so the sentence in
              this region is what a screen reader announces as the point moves. */}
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
                  {rows.map(({ line, n, value }) => (
                    <li key={line.value}>
                      <Swatch series={n} />
                      <span>{line.label}</span>
                      <span className="dc-chart-tooltip-value">{write(value)}</span>
                    </li>
                  ))}
                </ul>
                <span className="dc-visually-hidden">
                  {t("tooltipRows", { when, rows: rows.map(({ line, value }) => `${line.label} ${write(value)}`).join(", ") })}
                </span>
              </>
            ) : null}
          </div>
        </div>
        <span id={hintId} className="dc-visually-hidden">
          {t("inspectHint")}
        </span>
        <p className="dc-chart-x-labels" aria-hidden="true">
          <span>{labels[0] ? bucketText(labels[0].label, series.bucket, t, locale) : null}</span>
          <span>{labels.length > 0 ? bucketText(labels[labels.length - 1]!.label, series.bucket, t, locale) : null}</span>
        </p>
      </div>
      {lines.length > 1 ? (
        <ul className="dc-chart-legend" id={legendId} aria-label={t("chartLegend", { title })}>
          {lines.map((line) => (
            <li key={line.value}>
              <ToggleButton
                className="dc-chart-legend-button"
                isSelected={isShown(line)}
                isDisabled={isShown(line) && visible.length === 1}
                onChange={() => toggle(line.value)}
              >
                <Swatch series={seriesOf(line)} />
                {line.label}
              </ToggleButton>
            </li>
          ))}
        </ul>
      ) : null}
    </ChartFrame>
  );
}
