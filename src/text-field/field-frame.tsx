import { Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { FieldErrorProps } from "react-aria-components";
import { Spinner } from "../button/spinner.tsx";
import { Icon } from "../icons/index.ts";
import {
  CharacterCount,
  FieldDescription,
  FieldErrorText,
  FieldGroup,
  FieldLabel,
} from "../shared/field.tsx";
import "./text-field.css";

/** What every text-like field takes besides React Aria's own props. */
export interface FieldFrameProps {
  label: ReactNode;
  description?: ReactNode;
  /** Shown while the field is invalid. A function receives the validation result. */
  errorMessage?: FieldErrorProps["children"];
  /** Writes "Required" or "Optional" after the label, in the active language. */
  necessity?: "required" | "optional";
  /** Shown before the text, inside the box. */
  prefix?: ReactNode;
  /** Shown after the text, inside the box. */
  suffix?: ReactNode;
  /** Passed to the input, and shows how much of it the value has used. */
  maxLength?: number;
  /** A check is in progress. Shows a spinner as the suffix and marks the field busy. */
  isPending?: boolean;
  /** Replaces the spinner's accessible name, which is "Loading" in the active language. */
  loadingLabel?: string;
  /** Marks a valid value with a check, once the field has been validated. */
  showValid?: boolean;
  placeholder?: string;
}

/**
 * Tracks a value whether or not the caller controls it, so a field can know
 * what it holds (for the count and for validity) without owning it.
 */
export function useFieldValue<T>(
  value: T | undefined,
  defaultValue: T | undefined,
  onChange: ((value: T) => void) | undefined,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  return [
    current,
    (next: T) => {
      setInner(next);
      onChange?.(next);
    },
  ] as const;
}

/**
 * Whether the person has finished with the field once: they left it, or
 * pressed Enter in it. Validity is only shown after that, never on first
 * render. Returns the handlers to put on the React Aria field.
 */
export function useValidated<Blur, Key extends { key: string; continuePropagation?: () => void }>(props: {
  onBlur?: (event: Blur) => void;
  onKeyDown?: (event: Key) => void;
}) {
  const [validated, setValidated] = useState(false);
  return {
    validated,
    handlers: {
      onBlur: (event: Blur) => {
        setValidated(true);
        props.onBlur?.(event);
      },
      onKeyDown: (event: Key) => {
        if (event.key === "Enter") setValidated(true);
        // React Aria stops a key press at the field once a handler is attached, so Escape would
        // never reach a dialog around it. Pass it on after the caller's own handler, unless that
        // handler stops it: it sees a copy whose stopPropagation only records the request.
        if (!event.continuePropagation) {
          props.onKeyDown?.(event);
          return;
        }
        let stopped = false;
        props.onKeyDown?.({
          ...event,
          stopPropagation: () => {
            stopped = true;
          },
        });
        if (!stopped) event.continuePropagation();
      },
    },
  };
}

/**
 * The parts every text-like field shares, in order: label, the box (with its
 * prefix, control, extra controls and suffix), description, error and count.
 * It sits inside a React Aria field, which ties them together.
 */
export function FieldFrame({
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
  isInvalid,
  validated,
  hasValue,
  count,
  controls,
  children,
}: Omit<FieldFrameProps, "placeholder"> & {
  /** From the React Aria field's render props. */
  isInvalid: boolean;
  /** From useValidated. */
  validated: boolean;
  hasValue: boolean;
  /** The text to count against maxLength. */
  count: string;
  /** Extra buttons after the input, such as a clear or stepper button. */
  controls?: ReactNode;
  /** The input or textarea. */
  children: ReactNode;
}) {
  const valid = Boolean(showValid && validated && hasValue && !isInvalid && !isPending);
  const status = isPending ? <Spinner label={loadingLabel} /> : suffix;
  const after =
    status || valid ? (
      <>
        {status}
        {valid ? <Icon icon={Check} size="sm" className="dc-field-valid" /> : null}
      </>
    ) : null;
  return (
    <>
      <FieldLabel necessity={necessity}>{label}</FieldLabel>
      <FieldGroup prefix={prefix} suffix={after} isPending={isPending} isValid={valid}>
        {children}
        {controls}
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrorText>{errorMessage}</FieldErrorText>
      {maxLength !== undefined ? <CharacterCount value={count} max={maxLength} /> : null}
    </>
  );
}
