import type { ReactNode } from "react";
import "./prose.css";

export interface ProseProps {
  children?: ReactNode;
  className?: string;
}

/** Long-form content: headings, paragraphs, lists, links, tables and code, set to a readable line length. */
export function Prose({ children, className }: ProseProps) {
  return <div className={className ? `dc-prose ${className}` : "dc-prose"}>{children}</div>;
}
