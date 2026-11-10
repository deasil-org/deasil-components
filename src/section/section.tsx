import { useId, type ComponentProps, type ReactNode } from "react";
import { Heading, type HeadingLevel, type HeadingSize } from "../typography/index.ts";
import "./section.css";

export interface ContainerProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

/**
 * Centres its content at the page width, with a side gutter that keeps at
 * least 16px on a phone and clears a notch or rounded corner.
 */
export function Container({ className, ...props }: ContainerProps) {
  return <div {...props} className={className ? `dc-container ${className}` : "dc-container"} />;
}

export interface SectionProps extends Omit<ComponentProps<"section">, "children"> {
  /** `plain` sits on the page surface; `raised` is a band on the raised surface between hairlines. */
  surface?: "plain" | "raised";
  /** A title for the section. It also names the section as a region. */
  heading?: ReactNode;
  /** The heading's level in the document outline. Defaults to 2. */
  headingLevel?: HeadingLevel;
  /** The heading's look, independent of its level. */
  headingSize?: HeadingSize;
  children?: ReactNode;
}

/**
 * A full-width band of a page with vertical rhythm, holding its content in a
 * `Container`. An optional heading names it as a region; without one, pass
 * `aria-labelledby` or `aria-label` to make it one.
 */
export function Section({
  surface = "plain",
  heading,
  headingLevel = 2,
  headingSize,
  children,
  ...props
}: SectionProps) {
  const headingId = useId();
  return (
    <section
      {...props}
      aria-labelledby={props["aria-labelledby"] ?? (heading ? headingId : undefined)}
      className={props.className ? `dc-section ${props.className}` : "dc-section"}
      data-surface={surface}
    >
      <Container>
        {heading ? (
          <Heading level={headingLevel} size={headingSize} id={headingId} className="dc-section-heading">
            {heading}
          </Heading>
        ) : null}
        {children}
      </Container>
    </section>
  );
}
