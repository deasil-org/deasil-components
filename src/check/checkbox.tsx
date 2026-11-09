import { Check, Minus } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Checkbox as AriaCheckbox, type CheckboxProps as AriaCheckboxProps } from "react-aria-components";
import { Icon } from "../icons/index.ts";
import { CheckDescription, describedBy } from "./check-row.tsx";
import "../shared/field.css";
import "./check.css";

export interface CheckboxProps extends Omit<AriaCheckboxProps, "children" | "className"> {
  children: ReactNode;
  /** Help text under the label. It describes the box; it does not name it. */
  description?: ReactNode;
  /** Shown under the label while `isInvalid`, and linked as part of the box's description. */
  errorMessage?: ReactNode;
}

/**
 * A native checkbox drawn as a rounded square that fills with the accent when
 * ticked. Selected shows a check and indeterminate a minus, so neither relies on
 * colour. The whole label row is the target, and the description and error sit
 * outside the label so the box is named by its label alone.
 */
export function Checkbox({ children, description, errorMessage, ...props }: CheckboxProps) {
  const id = useId();
  const showError = Boolean(props.isInvalid && errorMessage);
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  return (
    <div className="dc-check">
      <AriaCheckbox
        {...props}
        className="dc-checkbox"
        aria-describedby={describedBy(description ? descriptionId : null, showError && errorId)}
      >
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
      </AriaCheckbox>
      <CheckDescription id={descriptionId}>{description}</CheckDescription>
      {showError ? (
        <p id={errorId} className="dc-field-error dc-check-error">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
