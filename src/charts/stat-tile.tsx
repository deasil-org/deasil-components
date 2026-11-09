import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { useLocale } from "react-aria-components";
import { Badge } from "../badge/index.ts";
import { formatNumber } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { Text } from "../typography/index.ts";
import { compactNumber } from "./plot.ts";
import "./charts.css";

export interface StatTileProps {
  /** What the figure counts. */
  label: string;
  /** A number is written for the active language; text is shown as it is. */
  value: number | string;
  /** Writes a number short, as 1.2M, in the active language. */
  compact?: boolean;
  /** The change against the period before, as a fraction: `0.12` is up 12%. */
  delta?: number;
  /** What the change is against, such as "vs previous 30 days". */
  deltaLabel?: string;
  /** Where a fall is the good direction, such as a bounce rate. */
  lowerIsBetter?: boolean;
  /**
   * A `Sparkline` of the trend. The tile's text carries the value, so the
   * sparkline is hidden from assistive technology whatever its own label.
   */
  sparkline?: ReactNode;
  className?: string;
}

/**
 * One headline figure with its change. The direction is written in the sign and
 * drawn as an arrow, so it reads without colour; a fall is never red, because a
 * smaller number is not an error. The tone only marks the good direction.
 */
export function StatTile({ label, value, delta, deltaLabel, lowerIsBetter = false, compact = false, sparkline, className }: StatTileProps) {
  const { locale } = useLocale();
  const direction = delta === undefined ? null : Math.round(delta * 100) > 0 ? "up" : Math.round(delta * 100) < 0 ? "down" : "flat"; // by the shown precision
  const good = direction !== null && direction !== "flat" && (direction === "down") === lowerIsBetter;

  return (
    <div className={className ? `dc-stat-tile ${className}` : "dc-stat-tile"}>
      <Text as="div" size="sm" muted className="dc-stat-tile-label">
        {label}
      </Text>
      <p className="dc-stat-tile-value">{typeof value === "number" ? (compact ? compactNumber(value, locale) : formatNumber(value, locale)) : value}</p>
      {direction !== null && delta !== undefined ? (
        <div className="dc-stat-tile-delta" data-direction={direction}>
          <Badge tone={good ? "success" : "neutral"}>
            <Icon icon={direction === "up" ? ArrowUp : direction === "down" ? ArrowDown : Minus} size="sm" />
            {formatNumber(delta, locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" })}
          </Badge>
          {deltaLabel ? (
            <Text as="span" size="sm" muted>
              {deltaLabel}
            </Text>
          ) : null}
        </div>
      ) : null}
      {sparkline ? (
        <div className="dc-stat-tile-sparkline" aria-hidden="true">
          {sparkline}
        </div>
      ) : null}
    </div>
  );
}
