import {
  Input,
  TextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { useFormLock } from "../shared/form-pending.ts";
import { FieldFrame, useFieldValue, useValidated, type FieldFrameProps } from "./field-frame.tsx";

export interface TextFieldProps
  extends FieldFrameProps,
    Omit<AriaTextFieldProps, "children" | "className" | "prefix"> {
  /** A multi-line field that grows with its text, up to eight lines. */
  multiline?: boolean;
  className?: string;
}

/**
 * A labelled text input with an optional description, error, character count,
 * prefix and suffix. It renders a native input or textarea with a `name`, so a
 * form posts it as usual, and React Aria ties the label, description and error
 * to it for assistive technology.
 */
export function TextField({
  label,
  description,
  errorMessage,
  necessity,
  prefix,
  suffix,
  maxLength,
  isPending,
  loadingLabel,
  showValid,
  placeholder,
  multiline,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: TextFieldProps) {
  const locked = useFormLock();
  const [current, setCurrent] = useFieldValue(value, defaultValue ?? "", onChange);
  const { validated, handlers } = useValidated(props);
  return (
    <AriaTextField
      {...props}
      isReadOnly={props.isReadOnly || locked}
      {...handlers}
      value={value}
      defaultValue={defaultValue}
      onChange={setCurrent}
      maxLength={maxLength}
      className={className ? `dc-field ${className}` : "dc-field"}
    >
      {({ isInvalid, isReadOnly }) => (
        <FieldFrame
          label={label}
          description={description}
          errorMessage={errorMessage}
          necessity={necessity}
          prefix={prefix}
          suffix={suffix}
          maxLength={maxLength}
          isPending={isPending}
          loadingLabel={loadingLabel}
          showValid={showValid}
          isInvalid={isInvalid}
          validated={validated}
          hasValue={current !== ""}
          count={current ?? ""}
        >
          {multiline ? (
            <TextArea
              className="dc-field-input"
              data-multiline=""
              placeholder={placeholder}
              rows={3}
              aria-readonly={isReadOnly || undefined}
            />
          ) : (
            <Input
              className="dc-field-input"
              placeholder={placeholder}
              aria-readonly={isReadOnly || undefined}
            />
          )}
        </FieldFrame>
      )}
    </AriaTextField>
  );
}
