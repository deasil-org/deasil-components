import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "../button/index.ts";
import { Icon } from "../icons/index.ts";
import { Heading, type HeadingLevel, Text } from "../typography/index.ts";
import "./feature-grid.css";

export interface FeatureGridItem {
  /** A decorative icon from `lucide-react`; it is hidden from assistive technology. */
  icon?: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  /** Makes the title a link. */
  href?: string;
}

export interface FeatureGridProps {
  items: FeatureGridItem[];
  /** The columns when there is room. Two columns show from 601px, and the requested three from 960px; a phone gets one. Defaults to 3. */
  columns?: 1 | 2 | 3;
  /** The level of each title's heading. Defaults to 3, for a grid under a level-two section title. */
  headingLevel?: HeadingLevel;
  className?: string;
}

/**
 * A list of features or short points, each a card with an optional icon, a
 * title and a sentence. The number of columns is chosen by CSS, so the
 * server's markup is already right on a phone.
 */
export function FeatureGrid({ items, columns = 3, headingLevel = 3, className }: FeatureGridProps) {
  return (
    <ul className={className ? `dc-feature-grid ${className}` : "dc-feature-grid"} data-columns={columns}>
      {items.map((item, index) => (
        <li key={index} className="dc-feature">
          {item.icon ? (
            <span className="dc-feature-icon">
              <Icon icon={item.icon} size="md" />
            </span>
          ) : null}
          <Heading level={headingLevel} size="lg" className="dc-feature-title">
            {item.href ? (
              <Link href={item.href} tone="neutral">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </Heading>
          <Text size="md" muted className="dc-feature-description">
            {item.description}
          </Text>
        </li>
      ))}
    </ul>
  );
}
