import { Table2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button, ToggleButton } from "../button/index.ts";
import { EmptyState } from "../empty-state/index.ts";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { Skeleton } from "../skeleton/index.ts";
import { Heading, Text, type HeadingLevel } from "../typography/index.ts";
import "./charts.css";

/**
 * Where a chart's data stands. `ready` and `partial` draw the chart; every other
 * state replaces it outright, so there are never empty axes to squint at.
 */
export type FrameStatus = "ready" | "loading" | "empty" | "error" | "partial";

export interface ChartFrameProps {
  /** Names the chart's region and heads it. */
  title: string;
  status: FrameStatus;
  /** The chart, drawn when the status is `ready` or `partial`. */
  children?: ReactNode;
  /** Replaces the default "No data" when the status is `empty`. */
  empty?: { title: string; description?: string; action?: ReactNode };
  /** Shown with a retry button when the status is `error`. */
  onRetry?: () => void;
  /** The same numbers as a table, offered behind a switch so every reader can reach them. */
  table?: ReactNode;
  /** Replaces the words of the error, or of the note under a `partial` chart. */
  message?: string;
  /** The title's heading level, which belongs to the page's outline. Defaults to 3. */
  headingLevel?: HeadingLevel;
  className?: string;
}

/**
 * The panel every chart shares: its title, the state it is in, and the switch
 * between the chart and a real table of the same numbers. That switch is what
 * decides whether a chart can be used with a screen reader or a keyboard.
 */
export function ChartFrame({
  title,
  status,
  children,
  empty,
  onRetry,
  table,
  message,
  headingLevel = 3,
  className,
}: ChartFrameProps) {
  const t = useStrings();
  const titleId = useId();
  const [showTable, setShowTable] = useState(false);
  const drawn = status === "ready" || status === "partial";

  return (
    <section
      className={className ? `dc-chart-frame ${className}` : "dc-chart-frame"}
      aria-labelledby={titleId}
      aria-busy={status === "loading" ? true : undefined}
      data-status={status}
    >
      <div className="dc-chart-head">
        <Heading id={titleId} level={headingLevel} size="md" className="dc-chart-title">
          {title}
        </Heading>
        {drawn && table ? (
          <ToggleButton size="sm" isSelected={showTable} onChange={setShowTable} aria-label={t("showAsTable", { title })}>
            <Icon icon={Table2} size="sm" />
            {t("table")}
          </ToggleButton>
        ) : null}
      </div>
      <div className="dc-chart-body">
        {status === "loading" ? (
          <>
            <Skeleton lines={3} height="160px" />
            <span className="dc-visually-hidden">{t("loading")}</span>
          </>
        ) : status === "empty" ? (
          <EmptyState
            title={empty?.title ?? t("noData")}
            description={empty?.description}
            action={empty?.action}
            headingLevel={Math.min(6, headingLevel + 1) as HeadingLevel}
          />
        ) : status === "error" ? (
          <div className="dc-chart-error" role="alert">
            <p>{message ?? t("loadFailed")}</p>
            {onRetry ? <Button variant="outlined" onPress={onRetry}>{t("tryAgain")}</Button> : null}
          </div>
        ) : showTable && table ? (
          <div className="dc-chart-table" role="region" aria-label={`${title}, ${t("table")}`} tabIndex={0}>
            {table}
          </div>
        ) : (
          children
        )}
      </div>
      {status === "partial" ? (
        <Text size="sm" muted className="dc-chart-note">
          {message ?? t("partialData")}
        </Text>
      ) : null}
    </section>
  );
}
