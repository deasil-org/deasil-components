import { seriesColour } from "./plot.ts";
import "./charts.css";

const WIDTH = 60;
const HEIGHT = 20;
const PAD_X = 3;
const PAD_Y = 3;

export interface SparklineProps {
  /** The values in order, oldest first. Nothing is drawn for none. */
  points: number[];
  /** Which series colour to draw in, from 0. Defaults to 0. */
  series?: number;
  /**
   * Summarises the trend in words, such as "Visitors rose over 7 days". With one
   * the sparkline is an image; without one it is decoration, hidden from
   * assistive technology, for use beside text that already states the value.
   */
  "aria-label"?: string;
  className?: string;
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * A small line of a series' shape, with a dot on the latest value so it does not
 * rest on colour alone. It always starts at zero, so a flat line of zeros draws
 * flat and a small change does not look large.
 */
export function Sparkline({ points, series = 0, "aria-label": label, className }: SparklineProps) {
  if (points.length === 0) return null;

  const top = Math.max(1, ...points);
  const x = (index: number) => (points.length === 1 ? WIDTH / 2 : PAD_X + (index / (points.length - 1)) * (WIDTH - 2 * PAD_X));
  const y = (value: number) => HEIGHT - PAD_Y - (Math.max(0, value) / top) * (HEIGHT - 2 * PAD_Y);
  const path = points.map((value, index) => `${index === 0 ? "M" : "L"}${round(x(index))} ${round(y(value))}`).join(" ");
  const last = points.length - 1;

  return (
    <svg
      className={className ? `dc-sparkline ${className}` : "dc-sparkline"}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH}
      height={HEIGHT}
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {points.length > 1 ? <path className="dc-sparkline-line dc-chart-line" d={path} style={{ stroke: seriesColour(series) }} /> : null}
      <circle className="dc-sparkline-dot dc-chart-fill" cx={round(x(last))} cy={round(y(points[last]!))} r={2} style={{ fill: seriesColour(series) }} />
    </svg>
  );
}
