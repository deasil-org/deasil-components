import type { ReactNode } from "react";
import "./text.css";

export type TextSize = "xs" | "sm" | "md" | "lg";
export type TextWeight = "regular" | "medium" | "semibold" | "bold";

export interface TextProps {
  as?: "p" | "span" | "div";
  /** A step on the type scale, not a control size. Defaults to `md`. */
  size?: TextSize;
  /** Draws the text in the muted colour, for secondary information. */
  muted?: boolean;
  weight?: TextWeight;
  children?: ReactNode;
  className?: string;
}

/** Body text at a step on the type scale. */
export function Text({
  as: Tag = "p",
  size = "md",
  muted = false,
  weight,
  children,
  className,
}: TextProps) {
  return (
    <Tag
      className={className ? `dc-text ${className}` : "dc-text"}
      data-size={size}
      data-muted={muted ? "" : undefined}
      data-weight={weight}
    >
      {children}
    </Tag>
  );
}
