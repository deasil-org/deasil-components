import type { ReactNode } from "react";
import "./form.css";

export interface FormActionsProps {
  children: ReactNode;
  /** Which side the buttons gather on, from 601px up. Defaults to `start`. */
  align?: "start" | "end";
  className?: string;
}

/** The form's buttons in a row, stacked full width on a phone. */
export function FormActions({ children, align = "start", className }: FormActionsProps) {
  return (
    <div className={className ? `dc-form-actions ${className}` : "dc-form-actions"} data-align={align}>
      {children}
    </div>
  );
}
