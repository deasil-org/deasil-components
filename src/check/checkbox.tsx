import { Check, Minus } from "lucide-react";
import { useFormLock } from "../shared/form-pending.ts";
import { useId, type ReactNode } from "react";
import {
  CheckboxButton,
  CheckboxField,
  type CheckboxFieldProps,
  Text,
  type CheckboxProps as AriaCheckboxProps,
  type FieldErrorProps,
} from "react-aria-components";
import { Icon } from "../icons/index.ts";
import { FieldErrorText } from "../shared/field.tsx";
import "../shared/field.css";
import "./check.css";

export interface CheckboxProps extends Omit<AriaCheckboxProps, "children" | "className"> {
  children: ReactNode;
  /** Help text under the label. It describes the box; it does not name it. */
  description?: ReactNode;
  /**
   * Shown under the label whenever the checkbox is invalid, whether the caller set `isInvalid`
   * or validation found a problem. A function receives the validation result. Without one, the
   * validation message is shown.
   */
  errorMessage?: FieldErrorProps["children"];
}

/**
 * A native checkbox drawn as a rounded square that fills with the accent when
 * ticked. Selected shows a check and indeterminate a minus, so neither relies on
 * colour. The whole label row is the target, and the description and error sit
 * outside the label so the box is named by its label alone. The error follows
 * React Aria's validation state, as a group's does.
 */
export function Checkbox({ children, description, errorMessage, ...props }: CheckboxProps) {
  const locked = useFormLock();
  // A stable id on the input, so an error summary can link to it.
  const generated = useId();
  return (
    <CheckboxField
      {...(props as CheckboxFieldProps)}
      id={props.id ?? generated}
      isReadOnly={props.isReadOnly || locked}
      className="dc-check">
      <CheckboxButton className="dc-checkbox">
        {({ isSelected, isIndeterminate }) => (
          <>
            <span className="dc-checkbox-box" aria-hidden="true">
              {isIndeterminate ? (
                <Icon icon={Minus} size="sm" />
              ) : isSelected ? (
                <Icon icon={Check} size="sm" />
              ) : null}
            </span>
            <span className="dc-check-label">{children}</span>
          </>
        )}
      </CheckboxButton>
      {description ? (
        <Text slot="description" className="dc-check-description">
          {description}
        </Text>
      ) : null}
      <FieldErrorText className="dc-check-error">{errorMessage}</FieldErrorText>
    </CheckboxField>
  );
}
