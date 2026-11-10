import type { ReactNode } from "react";
import { Eyebrow, Heading, Text } from "../typography/index.ts";
import "./page-header.css";

export interface PageHeaderProps {
  /** The page's level-one heading. */
  title: ReactNode;
  /** A small label above the title. */
  eyebrow?: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** A `Breadcrumbs`, drawn above the eyebrow and title. */
  breadcrumbs?: ReactNode;
  /** Controls for the whole page, at the end of the row; below the title on a phone. */
  actions?: ReactNode;
  className?: string;
}

/**
 * The top of a page: where you are, what it is and the controls that act on
 * all of it. The same block on every page, so moving between pages never
 * means re-finding the basics.
 */
export function PageHeader({ title, eyebrow, description, breadcrumbs, actions, className }: PageHeaderProps) {
  return (
    <header className={className ? `dc-page-header ${className}` : "dc-page-header"}>
      <div className="dc-page-header-main">
        {breadcrumbs}
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Heading level={1} size="3xl" className="dc-page-header-title">
          {title}
        </Heading>
        {description ? (
          <Text as="div" muted className="dc-page-header-description">
            {description}
          </Text>
        ) : null}
      </div>
      {actions ? <div className="dc-page-header-actions">{actions}</div> : null}
    </header>
  );
}
