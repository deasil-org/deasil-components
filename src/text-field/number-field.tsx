import { Minus, Plus } from "lucide-react";
import { useFormLock } from "../shared/form-pending.ts";
import {
  Button,
  Input,
  NumberField as AriaNumberField,
  type NumberFieldProps as AriaNumberFieldProps,
} from "react-aria-components";
import { Icon } from "../icons/index.ts";
import { FieldFrame, useFieldValue, useValidated, type FieldFrameProps } from "./field-frame.tsx";

export interface NumberFieldProps
  extends Omit<FieldFrameProps, "maxLength">,
    Omit<AriaNumberFieldProps, "children" | "className" | "prefix"> {
  /** Passed to the input. React Aria picks a keyboard from the format; this overrides it. */
  inputMode?: "numeric" | "decimal" | "text";
  autoComplete?: string;
  className?: string;
}

/**
 * A number input with step buttons. Arrow keys, Page Up and Page Down, and
 * the mouse wheel step it too. `formatOptions` takes any `Intl.NumberFormat`
 * options and the number is shown in the active locale.
 */
export function NumberField({
  label,
  description,
  errorMessage,
  necessity,
  prefix,
  suffix,
  isPending,
  loadingLabel,
  showValid,
  placeholder,
  inputMode,
  autoComplete,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: NumberFieldProps) {
  const locked = useFormLock();
  const [current, setCurrent] = useFieldValue(value, defaultValue, onChange);
  const { validated, handlers } = useValidated(props);
  return (
    <AriaNumberField
      {...props}
      isReadOnly={props.isReadOnly || locked}
      {...handlers}
      value={value}
      defaultValue={defaultValue}
      onChange={setCurrent}
      className={className ? `dc-field ${className}` : "dc-field"}
    >
      {({ isInvalid }) => (
        <FieldFrame
          label={label}
          description={description}
          errorMessage={errorMessage}
          necessity={necessity}
          prefix={prefix}
          suffix={suffix}
          isPending={isPending}
          loadingLabel={loadingLabel}
          showValid={showValid}
          isInvalid={isInvalid}
          validated={validated}
          hasValue={current !== undefined && !Number.isNaN(current)}
          count=""
          controls={
            <span className="dc-field-steppers">
              <Button slot="decrement" className="dc-field-stepper">
                <Icon icon={Minus} size="sm" />
              </Button>
              <Button slot="increment" className="dc-field-stepper">
                <Icon icon={Plus} size="sm" />
              </Button>
            </span>
          }
        >
          <Input
            className="dc-field-input"
            placeholder={placeholder}
            inputMode={inputMode}
            autoComplete={autoComplete}
          />
        </FieldFrame>
      )}
    </AriaNumberField>
  );
}
