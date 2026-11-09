import type { RefObject } from "react";
import { InputContext, useSlottedContext, type ValidationResult } from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import type { StringKey } from "../i18n/index.ts";

type Translate = (key: StringKey, values?: Record<string, string | number>) => string;

/** What the control itself asks for, read from the input. */
export interface Limits {
  type?: string;
  minLength?: number;
  maxLength?: number;
  min?: string;
  max?: string;
}

type InputProps = {
  type?: string;
  minLength?: number;
  maxLength?: number;
  min?: string | number;
  max?: string | number;
  ref?: RefObject<HTMLInputElement | null>;
};

/** The field's own props, with the range read from the input when the props don't carry it. */
function limitsOf(props: InputProps | null | undefined): Limits {
  if (!props) return {};
  const input = props.ref?.current;
  const text = (value: string | number | undefined) =>
    value === undefined || value === "" ? undefined : String(value);
  return {
    type: props.type,
    minLength: props.minLength,
    maxLength: props.maxLength,
    min: text(props.min) ?? text(input?.min),
    max: text(props.max) ?? text(input?.max),
  };
}

/**
 * The sentence for a failed validation, in the active language. A custom
 * `validate` result or a server error is returned as it came. A constraint
 * with no sentence of its own, or whose limit can't be read, keeps the
 * browser's message.
 */
export function validationMessage(
  t: Translate,
  { validationDetails: d, validationErrors }: Pick<ValidationResult, "validationDetails" | "validationErrors">,
  limits: Limits = {},
): string {
  const asReturned = validationErrors.join(" ");
  if (d.customError) return asReturned;
  if (d.valueMissing) return t("validation.required");
  if (d.typeMismatch && limits.type === "email") return t("validation.email");
  if (d.tooShort && limits.minLength) return t("validation.tooShort", { min: limits.minLength });
  if (d.tooLong && limits.maxLength !== undefined) return t("validation.tooLong", { max: limits.maxLength });
  if (d.patternMismatch) return t("validation.pattern");
  if (d.rangeUnderflow && limits.min) return t("validation.rangeUnderflow", { min: Number(limits.min) });
  if (d.rangeOverflow && limits.max) return t("validation.rangeOverflow", { max: Number(limits.max) });
  return asReturned;
}

/**
 * The default error text for the field it is used in: every field's error
 * goes through this when it has no `errorMessage` of its own, so a form gets
 * the library's sentences without each field being told.
 */
export function useValidationMessage(): (result: ValidationResult) => string {
  const t = useStrings();
  const input = useSlottedContext(InputContext) as InputProps | null;
  return (result) => validationMessage(t, result, limitsOf(input));
}
