import type { ReactNode } from "react";
import "./code.css";

export interface CodeProps {
  children?: ReactNode;
  className?: string;
}

/** Inline code, in the monospace face. */
export function Code({ children, className }: CodeProps) {
  return <code className={className ? `dc-code ${className}` : "dc-code"}>{children}</code>;
}
