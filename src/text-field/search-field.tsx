import { Search, X } from "lucide-react";
import { useFormLock } from "../shared/form-pending.ts";
import {
  Button,
  Input,
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
} from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { FieldFrame, useFieldValue, useValidated, type FieldFrameProps } from "./field-frame.tsx";

export interface SearchFieldProps
  extends FieldFrameProps,
    Omit<AriaSearchFieldProps, "children" | "className" | "prefix"> {
  /** Replaces the clear button's accessible name, which is "Clear" in the active language. */
  clearLabel?: string;
  className?: string;
}

/**
 * A text field for searching. It has a magnifier before the text unless given
 * a prefix, and a clear button once there is text. Escape clears it and Enter
 * submits it.
 */
export function SearchField({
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
  clearLabel,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: SearchFieldProps) {
  const locked = useFormLock();
  const t = useStrings();
  const [current, setCurrent] = useFieldValue(value, defaultValue ?? "", onChange);
  const { validated, handlers } = useValidated(props);
  return (
    <AriaSearchField
      {...props}
      isReadOnly={props.isReadOnly || locked}
      {...handlers}
      value={value}
      defaultValue={defaultValue}
      onChange={setCurrent}
      maxLength={maxLength}
      className={className ? `dc-field ${className}` : "dc-field"}
    >
      {({ isInvalid, isEmpty, isReadOnly }) => (
        <FieldFrame
          label={label}
          description={description}
          errorMessage={errorMessage}
          necessity={necessity}
          prefix={prefix ?? <Icon icon={Search} size="sm" />}
          suffix={suffix}
          maxLength={maxLength}
          isPending={isPending}
          loadingLabel={loadingLabel}
          showValid={showValid}
          isInvalid={isInvalid}
          validated={validated}
          hasValue={current !== ""}
          count={current ?? ""}
          controls={
            isEmpty ? null : (
              <Button className="dc-field-clear" aria-label={clearLabel ?? t("clear")}>
                <Icon icon={X} size="sm" />
              </Button>
            )
          }
        >
          <Input
            className="dc-field-input"
            placeholder={placeholder}
            aria-readonly={isReadOnly || undefined}
          />
        </FieldFrame>
      )}
    </AriaSearchField>
  );
}
