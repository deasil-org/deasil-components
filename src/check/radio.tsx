import { useId, type ReactNode } from "react";
import { useFormLock } from "../shared/form-pending.ts";
import {
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
} from "react-aria-components";
import { FieldDescription, FieldErrorText, FieldLabel } from "../shared/field.tsx";
import { joinIds } from "../shared/join-ids.ts";
import { CheckDescription } from "./check-row.tsx";
import "./check.css";

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, "children" | "className"> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown only while the group is invalid. A function receives the validation result. */
  errorMessage?: Parameters<typeof FieldErrorText>[0]["children"];
  /** Writes "Required" or "Optional" after the label, in the active language. */
  necessity?: "required" | "optional";
  children: ReactNode;
}

/**
 * One choice of a few, all visible. Native radios share `name`, so a form posts
 * the chosen value, and the arrow keys move the choice as in any radio group.
 */
export function RadioGroup({
  label,
  description,
  errorMessage,
  necessity,
  children,
  ...props
}: RadioGroupProps) {
  const locked = useFormLock();
  return (
    <AriaRadioGroup {...props} isReadOnly={props.isReadOnly || locked} className="dc-radio-group">
      <FieldLabel necessity={necessity}>{label}</FieldLabel>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <div className="dc-check-options">{children}</div>
      <FieldErrorText>{errorMessage}</FieldErrorText>
    </AriaRadioGroup>
  );
}

export interface RadioProps extends Omit<AriaRadioProps, "children" | "className"> {
  children: ReactNode;
  /** Help text under the label. It describes the radio; it does not name it. */
  description?: ReactNode;
}

/** One choice inside a `RadioGroup`. The chosen one shows a thick ring as well as the accent. */
export function Radio({ children, description, ...props }: RadioProps) {
  const descriptionId = useId();
  const generated = useId();
  return (
    <div className="dc-check">
      <AriaRadio
        {...props}
        id={props.id ?? generated}
        className="dc-radio"
        aria-describedby={joinIds(props["aria-describedby"], description ? descriptionId : undefined)}
      >
        <span className="dc-radio-dot" aria-hidden="true" />
        <span className="dc-check-label">{children}</span>
      </AriaRadio>
      <CheckDescription id={descriptionId}>{description}</CheckDescription>
    </div>
  );
}
