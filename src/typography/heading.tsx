import type { ReactNode } from "react";
import "./heading.css";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "display";

export interface HeadingProps {
  /** The semantic level, which decides the element: `<h1>` to `<h6>`. */
  level: HeadingLevel;
  /**
   * A step on the type scale, independent of the level. These are not the
   * sm/md/lg control sizes. Defaults by level: 1 is 3xl, 2 is 2xl, 3 is xl,
   * 4 is lg, and 5 and 6 are md.
   */
  size?: HeadingSize;
  children?: ReactNode;
  id?: string;
  className?: string;
}

const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: "3xl",
  2: "2xl",
  3: "xl",
  4: "lg",
  5: "md",
  6: "md",
};

/** A heading. The level is the document outline; the size is how it looks. */
export function Heading({ level, size, children, id, className }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={className ? `dc-heading ${className}` : "dc-heading"}
      data-size={size ?? DEFAULT_SIZE[level]}
    >
      {children}
    </Tag>
  );
}
