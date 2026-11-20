import { useId, type ComponentProps, type ElementType, type ReactNode } from "react";
import type { HeadingLevel } from "../typography/index.ts";
import "./panel.css";

export interface PanelProps extends Omit<ComponentProps<"section">, "children"> {
  /** Names the panel, in its head. It also names the panel as a region. */
  heading: ReactNode;
  /** The heading's level in the document outline. Defaults to 2. */
  headingLevel?: HeadingLevel;
  /** A line under the heading, in the head, such as what the panel's figures count. It is not part of the panel's name. */
  description?: ReactNode;
  /** What acts on the whole panel, such as a link to see more, at the head's end. */
  actions?: ReactNode;
  /** `plain` sits on the surface; `raised` is on the raised surface, and so is what it holds. */
  surface?: "plain" | "raised";
  /**
   * `danger` borders the panel and writes its heading in the danger colour, for
   * what cannot be undone. Colour never says it alone: the heading must too.
   */
  tone?: "neutral" | "danger";
  /** Puts the content against the panel's edges, for a table or a list that draws its own. */
  flush?: boolean;
  children?: ReactNode;
}

/**
 * A bordered group under its own heading, smaller than a Section, which is a
 * band across the page. The heading sits over a hairline inset from the
 * panel's sides, with any actions at its end, and the content below.
 */
export function Panel({
  heading,
  headingLevel = 2,
  description,
  actions,
  surface = "plain",
  tone = "neutral",
  flush = false,
  children,
  className,
  ...props
}: PanelProps) {
  const headingId = useId();
  const Title: ElementType = `h${headingLevel}`;
  return (
    <section
      {...props}
      aria-labelledby={props["aria-labelledby"] ?? headingId}
      className={className ? `dc-panel ${className}` : "dc-panel"}
      data-surface={surface}
      data-tone={tone}
    >
      <div className="dc-panel-head">
        {description ? (
          <div className="dc-panel-heading">
            <Title id={headingId} className="dc-panel-title">
              {heading}
            </Title>
            <p className="dc-panel-description">{description}</p>
          </div>
        ) : (
          <Title id={headingId} className="dc-panel-title">
            {heading}
          </Title>
        )}
        {actions ? <div className="dc-panel-actions">{actions}</div> : null}
      </div>
      <div className="dc-panel-body" data-flush={flush ? "" : undefined}>
        {children}
      </div>
    </section>
  );
}
