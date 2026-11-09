import type { ReactNode } from "react";
import { useFormLock } from "../shared/form-pending.ts";
import {
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from "react-aria-components";
import { FieldDescription, FieldErrorText, FieldLabel } from "../shared/field.tsx";
import "./check.css";

export interface CheckboxGroupProps extends Omit<AriaCheckboxGroupProps, "children" | "className"> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown only while the group is invalid. A function receives the validation result. */
  errorMessage?: Parameters<typeof FieldErrorText>[0]["children"];
  /** Writes "Required" or "Optional" after the label, in the active language. */
  necessity?: "required" | "optional";
  children: ReactNode;
}

/** Several `Checkbox`es under one label, description and error, with their chosen values as an array. */
export function CheckboxGroup({
  label,
  description,
  errorMessage,
  necessity,
  children,
  ...props
}: CheckboxGroupProps) {
  const locked = useFormLock();
  return (
    <AriaCheckboxGroup {...props} isReadOnly={props.isReadOnly || locked} className="dc-checkbox-group">
      <FieldLabel necessity={necessity}>{label}</FieldLabel>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <div className="dc-check-options">{children}</div>
      <FieldErrorText>{errorMessage}</FieldErrorText>
    </AriaCheckboxGroup>
  );
}
