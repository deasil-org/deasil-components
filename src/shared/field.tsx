import type { ReactNode } from "react";
import { FieldError, type FieldErrorProps, Group, Label, Text } from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import { useValidationMessage } from "./validation-message.ts";
import "./field.css";

/** The label above a field, with the word "Required" or "Optional" after it when asked. */
export function FieldLabel({
  children,
  necessity,
}: {
  children: ReactNode;
  necessity?: "required" | "optional";
}) {
  const t = useStrings();
  return (
    <Label className="dc-field-label">
      {children}
      {necessity ? <span className="dc-field-necessity">{t(necessity)}</span> : null}
    </Label>
  );
}

/** Help text below a field, tied to it as its description. */
export function FieldDescription({ children }: { children: ReactNode }) {
  return (
    <Text slot="description" className="dc-field-description">
      {children}
    </Text>
  );
}

/**
 * The field's error, shown only while it is invalid. Without children it says
 * what to do in the active language (see validation-message.ts); pass children
 * to replace that.
 */
export function FieldErrorText({
  children,
  className,
}: {
  children?: FieldErrorProps["children"];
  className?: string;
}) {
  const defaultMessage = useValidationMessage();
  return (
    <FieldError
      data-dc-field-error=""
      className={className ? `dc-field-error ${className}` : "dc-field-error"}
    >
      {children ?? defaultMessage}
    </FieldError>
  );
}

/** The box around a control, with optional adornments before and after it. */
export function FieldGroup({
  prefix,
  suffix,
  isPending,
  isValid,
  children,
}: {
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** A check is in progress: the group is announced as busy. */
  isPending?: boolean;
  /** The value has been checked and passed: the group carries `data-valid`. */
  isValid?: boolean;
  children: ReactNode;
}) {
  return (
    <Group
      className="dc-field-group"
      aria-busy={isPending ? "true" : undefined}
      data-valid={isValid ? "" : undefined}
    >
      {prefix ? <span className="dc-field-adornment">{prefix}</span> : null}
      {children}
      {suffix ? <span className="dc-field-adornment">{suffix}</span> : null}
    </Group>
  );
}

/** How much of a limit a value has used, as a polite live region. */
export function CharacterCount({ value, max }: { value: string; max: number }) {
  const t = useStrings();
  const count = value.length;
  return (
    <span
      className="dc-character-count"
      aria-live="polite"
      aria-atomic="true"
      data-over={count > max ? "" : undefined}
    >
      {t("characterCount", { count, max })}
    </span>
  );
}
