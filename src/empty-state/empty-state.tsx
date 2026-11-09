import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Icon } from "../icons/index.ts";
import { Heading, Text, type HeadingLevel } from "../typography/index.ts";
import "./empty-state.css";

export interface EmptyStateProps {
  /** A glyph in a soft circle above the title. Decoration only; it is hidden from assistive technology. */
  icon?: LucideIcon;
  title: string;
  /** Why there is nothing here, and what would change that. */
  description?: ReactNode;
  /** The one action that changes it, such as a `Button`. */
  action?: ReactNode;
  /** The title's heading level, which belongs to the page's outline. Defaults to 2. */
  headingLevel?: HeadingLevel;
  className?: string;
}

/**
 * What stands in place of a chart or list with nothing to show: what would be
 * here, why it is not, and the one action that changes that. It replaces the
 * element outright, so there are no empty axes or header rows around it.
 */
export function EmptyState({ icon, title, description, action, headingLevel = 2, className }: EmptyStateProps) {
  return (
    <div className={className ? `dc-empty ${className}` : "dc-empty"}>
      {icon ? (
        <span className="dc-empty-icon" aria-hidden="true">
          <Icon icon={icon} size="lg" />
        </span>
      ) : null}
      <Heading level={headingLevel} size="lg" className="dc-empty-title">
        {title}
      </Heading>
      {description ? (
        <Text as="div" muted className="dc-empty-description">
          {description}
        </Text>
      ) : null}
      {action ? <div className="dc-empty-action">{action}</div> : null}
    </div>
  );
}
