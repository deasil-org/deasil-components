import type { ReactNode } from "react";
import { Eyebrow, Heading, Text } from "../typography/index.ts";
import "./hero.css";

export interface HeroProps {
  /** A small label above the title. */
  eyebrow?: ReactNode;
  /** The page's level-one heading. */
  title: ReactNode;
  /** A sentence or two under the title. */
  description?: ReactNode;
  /** Buttons or links, drawn in a row under the description. */
  actions?: ReactNode;
  /** An image, screenshot or other picture. It sits beside the text, and below it at 600px and narrower. */
  media?: ReactNode;
  className?: string;
}

/**
 * The opening of a page: a title, a short description, the next steps, and a
 * picture. The title is the page's `<h1>`, so use one Hero per page. It is not
 * a landmark; it renders inside the page's `<main>`. The media stacks below the
 * text at 600px and narrower, decided by CSS so the server's markup is already
 * right on a phone.
 */
export function Hero({ eyebrow, title, description, actions, media, className }: HeroProps) {
  return (
    <div className={className ? `dc-hero ${className}` : "dc-hero"} data-media={media ? "true" : "false"}>
      <div className="dc-hero-text">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Heading level={1} size="4xl" className="dc-hero-title">
          {title}
        </Heading>
        {description ? (
          <Text size="lg" muted className="dc-hero-description">
            {description}
          </Text>
        ) : null}
        {actions ? <div className="dc-hero-actions">{actions}</div> : null}
      </div>
      {media ? <div className="dc-hero-media">{media}</div> : null}
    </div>
  );
}
