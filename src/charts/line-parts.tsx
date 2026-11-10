import { useLocale } from "react-aria-components";
import { compactNumber, longestLabel, seriesColour, yPercent } from "./plot.ts";
import type { Point } from "./states.ts";

/** Gives a value that is not a finite number the same meaning as no value: a gap. */
export function sanitise(points: Point[]): Point[] {
  return points.map((point) => (point.value !== null && !Number.isFinite(point.value) ? { ...point, value: null } : point));
}

/** The y of a value in the drawing: never above the top of the plot or below zero. */
export function clampPercent(value: number, top: number): number {
  return Math.min(100, Math.max(0, yPercent(Math.max(0, value), top)));
}

/** A short line in a series' colour and dash, so a legend, tooltip or list entry matches its line without colour. */
export function Swatch({ series }: { series: number }) {
  return (
    <svg className="dc-chart-swatch" viewBox="0 0 20 8" width={20} height={8} aria-hidden="true" focusable="false">
      <line
        className="dc-chart-line dc-chart-series dc-chart-swatch-line"
        data-series={seriesName(series)}
        x1={1}
        x2={19}
        y1={4}
        y2={4}
        style={{ stroke: seriesColour(series) }}
      />
    </svg>
  );
}

/** "1" to "5" for the five series, "other" for the rest: the name CSS gives a line style. */
export function seriesName(series: number): string {
  return series >= 0 && series < 5 ? String(series + 1) : "other";
}

/** Zero and two round steps, down the left of the plot. */
export function YLabels({ ticks, top }: { ticks: [0, number, number]; top: number }) {
  const { locale } = useLocale();
  const labels = ticks.map((tick) => compactNumber(tick, locale));
  return (
    <ul className="dc-chart-y-labels" aria-hidden="true" data-longest={longestLabel(labels)}>
      {[...ticks].reverse().map((tick) => (
        <li key={tick} style={{ top: `${yPercent(tick, top)}%` }}>
          {compactNumber(tick, locale)}
        </li>
      ))}
    </ul>
  );
}
