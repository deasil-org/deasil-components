import { scaleLinear } from "@visx/scale";
import { AreaClosed, LinePath } from "@visx/shape";
import { useId } from "react";
import { useLocale } from "react-aria-components";
import { formatNumber, useStrings, type StringKey } from "../i18n/index.ts";
import { ChartFrame, type ChartFrameProps } from "./chart-frame.tsx";
import { clampPercent, sanitise, YLabels } from "./line-parts.tsx";
import { niceTicks, PLOT_HEIGHT, PLOT_WIDTH, seriesColour, xPercent } from "./plot.ts";
import { bucketText, chartMode, touchesPartial, type Bucket, type Point } from "./states.ts";
import { useInspect } from "./use-inspect.ts";
import "./charts.css";

// Inline SVG rather than canvas: a canvas exposes no document structure, so
// every accessibility affordance would have to be bolted on beside it. The
// drawing stretches to its box (plot.ts); its labels and dots are HTML.

type Strings = (key: StringKey, values?: Record<string, string | number>) => string;
type Known = Point & { value: number };

const isKnown = (point: Point): point is Known => point.value !== null;

export interface TrendSummaryOptions {
  title: string;
  points: Point[];
  strings: Strings;
  locale: string;
  bucket?: Bucket;
  /** Writes a value with its unit. Defaults to the number for the locale. */
  formatValue?: (value: number) => string;
}

/** The shape of the trend, for a screen reader: direction, ends and total. */
export function trendSummary({ title, points, strings, locale, bucket = "day", formatValue }: TrendSummaryOptions): string {
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const values = sanitise(points).filter(isKnown);
  if (values.length === 0) return strings("trendNone", { title });
  const first = values[0]!;
  const last = values[values.length - 1]!;
  const total = values.reduce((sum, point) => sum + point.value, 0);
  const direction = last.value > first.value ? "trendRising" : last.value < first.value ? "trendFalling" : "trendFlat";
  const on = (point: Point) => bucketText(point.label, bucket, strings, locale, point.partial);
  return strings(direction, {
    title,
    first: write(first.value),
    firstDay: on(first),
    last: write(last.value),
    lastDay: on(last),
    total: write(total),
  });
}

export interface LineChartProps extends Pick<ChartFrameProps, "empty" | "onRetry" | "message" | "headingLevel" | "className"> {
  /** Names the chart's region and heads it. */
  title: string;
  /**
   * The values in order. A `null` is a gap: the line breaks there rather than
   * guessing across it. A value that is not a finite number is treated as one.
   */
  points: Point[];
  /** What each point counts: a day, a week (by its Monday) or a month. */
  bucket?: Bucket;
  /**
   * Writes a value with its unit in the product's language, such as
   * "1 234 visiteurs". Defaults to the number written for the active language.
   */
  formatValue?: (value: number) => string;
  /** Where the data stands. Defaults to `ready`. */
  status?: ChartFrameProps["status"];
}

/** Stands in for the figure while the sentence is built, so it can be styled on its own. */
// A private-use character, so no translation or date can contain it.
const FIGURE = "\uE000";

/**
 * One series over time: the figure alone for a single point, a dot on every
 * point when there are few, and a line that breaks at a gap. Three round
 * gridlines from zero give it a scale. Hovering, tapping or the arrow keys
 * inspect a point.
 */
export function LineChart({
  title,
  points: given,
  bucket = "day",
  formatValue,
  status = "ready",
  empty,
  onRetry,
  message,
  headingLevel,
  className,
}: LineChartProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const hintId = useId();
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const frame = { title, empty, onRetry, message, headingLevel, className };

  const points = sanitise(given);
  const values = points.filter(isKnown);
  const mode = chartMode(points);
  const ticks = niceTicks(Math.max(0, ...values.map((point) => point.value)));
  const top = ticks[2];
  const left = (index: number) => xPercent(index, points.length);
  const xAt = (index: number) => (left(index) / 100) * PLOT_WIDTH;
  const yOf = (point: Point) => (clampPercent(point.value ?? 0, top) / 100) * PLOT_HEIGHT;
  const knownIndexes = points.flatMap((point, index) => (point.value === null ? [] : [index]));
  const { active, canvasRef, svgProps } = useInspect(knownIndexes, xAt);

  if (status !== "ready" && status !== "partial") return <ChartFrame {...frame} status={status} />;
  if (mode === "empty") return <ChartFrame {...frame} status="empty" />;

  const table = (
    <table className="dc-chart-data-table">
      <caption className="dc-visually-hidden">{title}</caption>
      <thead>
        <tr>
          <th scope="col">{t("date")}</th>
          <th scope="col" className="dc-chart-numeric">
            {title}
          </th>
        </tr>
      </thead>
      <tbody>
        {points.map((point, index) => (
          <tr key={index}>
            <th scope="row">{bucketText(point.label, bucket, t, locale, point.partial)}</th>
            <td className="dc-chart-numeric">{point.value === null ? t("noData") : write(point.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (mode === "single") {
    const only = values[0]!;
    const sentence = t("singleValue", { value: FIGURE, day: bucketText(only.label, bucket, t, locale, only.partial) });
    return (
      <ChartFrame {...frame} status={status} table={table}>
        <p className="dc-chart-single">
          {/* One sentence, so translators set the word order; the figure is cut out of it to be styled. */}
          {sentence.split(FIGURE).flatMap((part, index) =>
            index === 0 ? [part] : [<span key={index} className="dc-chart-single-value">{write(only.value)}</span>, part],
          )}
        </p>
      </ChartFrame>
    );
  }

  const yScale = scaleLinear({ domain: [0, top], range: [PLOT_HEIGHT, 0] });
  const shown = active === null ? null : (points[active] as Known);
  const activeX = shown ? xAt(active!) : 0;
  const colour = seriesColour(0);
  const spoken = shown ? `${bucketText(shown.label, bucket, t, locale, shown.partial)}: ${write(shown.value)}` : "";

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
            aria-label={trendSummary({ title, points, strings: t, locale, bucket, formatValue })}
            aria-describedby={hintId}
            {...svgProps}
          >
            {ticks.map((tick) => (
              <line key={tick} className="dc-chart-gridline" x1={0} x2={PLOT_WIDTH} y1={yScale(tick)} y2={yScale(tick)} />
            ))}
            <AreaClosed<Point>
              className="dc-chart-area dc-chart-fill"
              data={points}
              x={(_, index) => xAt(index)}
              y={yOf}
              yScale={yScale}
              defined={(point) => point.value !== null}
              style={{ fill: colour }}
            />
            {/* Solid through whole buckets, dashed into a partial one (a week the
                range cuts, or today), so a bucket still filling never reads as a drop. */}
            <LinePath<Point>
              className="dc-chart-series dc-chart-line"
              data={points}
              x={(_, index) => xAt(index)}
              y={yOf}
              defined={(point) => point.value !== null && !point.partial}
              style={{ stroke: colour }}
            />
            {points.some((point) => point.partial) ? (
              <LinePath<Point>
                className="dc-chart-series dc-chart-line dc-chart-partial"
                data={points}
                x={(_, index) => xAt(index)}
                y={yOf}
                defined={(point, index) => point.value !== null && touchesPartial(points, index)}
                style={{ stroke: colour }}
              />
            ) : null}
            {shown ? <line className="dc-chart-crosshair" x1={activeX} x2={activeX} y1={0} y2={PLOT_HEIGHT} /> : null}
          </svg>
          {/* Dots in HTML, so they stay round however the drawing stretches. */}
          {points.map((point, index) =>
            point.value !== null && (point.partial || mode === "few") ? (
              <span
                key={index}
                className={`dc-chart-point ${point.partial ? "dc-chart-point-partial" : "dc-chart-point-hollow"}`}
                style={{ left: `${left(index)}%`, top: `${clampPercent(point.value, top)}%`, color: colour }}
                aria-hidden="true"
              />
            ) : null,
          )}
          {shown ? (
            <span
              className="dc-chart-point dc-chart-point-active"
              style={{ left: `${left(active!)}%`, top: `${clampPercent(shown.value, top)}%`, color: colour }}
              aria-hidden="true"
            />
          ) : null}
          {/* The active point's figure beside the crosshair, on whichever side has
              room. A polite live region rather than aria-activedescendant: the plot
              is one image-role element with no addressable points, so a change in
              this region is what a screen reader announces as the point moves. */}
          <div
            className="dc-chart-tooltip"
            role="status"
            data-open={shown ? true : undefined}
            data-side={activeX > PLOT_WIDTH / 2 ? "left" : "right"}
            style={shown ? { left: `${(activeX / PLOT_WIDTH) * 100}%` } : undefined}
          >
            {shown ? (
              <>
                <p className="dc-chart-tooltip-day" aria-hidden="true">
                  {bucketText(shown.label, bucket, t, locale, shown.partial)}
                </p>
                <p className="dc-chart-tooltip-value" aria-hidden="true">
                  {write(shown.value)}
                </p>
                <span className="dc-visually-hidden">{spoken}</span>
              </>
            ) : null}
          </div>
        </div>
        <span id={hintId} className="dc-visually-hidden">
          {t("inspectHint")}
        </span>
        <p className="dc-chart-x-labels" aria-hidden="true">
          <span>{bucketText(points[0]!.label, bucket, t, locale)}</span>
          <span>{bucketText(points[points.length - 1]!.label, bucket, t, locale)}</span>
        </p>
      </div>
    </ChartFrame>
  );
}
