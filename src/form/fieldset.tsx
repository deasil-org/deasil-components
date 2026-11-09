import { useId, type ReactNode } from "react";
import "./form.css";

export interface FieldsetProps {
  /** Names the group. */
  legend: ReactNode;
  /** Help text for the whole group, announced after its name. */
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A group of related fields under a legend. */
export function Fieldset({ legend, description, children, className }: FieldsetProps) {
  const descriptionId = useId();
  return (
    <fieldset
      className={className ? `dc-fieldset ${className}` : "dc-fieldset"}
      aria-describedby={description ? descriptionId : undefined}
    >
      <legend className="dc-fieldset-legend">{legend}</legend>
      {description ? (
        <p id={descriptionId} className="dc-fieldset-description">
          {description}
        </p>
      ) : null}
      {children}
    </fieldset>
  );
}
