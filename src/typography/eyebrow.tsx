import type { ReactNode } from "react";
import "./eyebrow.css";

export interface EyebrowProps {
  children?: ReactNode;
  className?: string;
}

/** A small label above a heading, naming the section it opens. */
export function Eyebrow({ children, className }: EyebrowProps) {
  return <p className={className ? `dc-eyebrow ${className}` : "dc-eyebrow"}>{children}</p>;
}
