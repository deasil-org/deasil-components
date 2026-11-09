import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import {
  Button,
  GroupContext,
  ListBox,
  Select as AriaSelect,
  type SelectProps as AriaSelectProps,
  SelectValue,
} from "react-aria-components";
import { useFormLock } from "../shared/form-pending.ts";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import { Spinner } from "../button/spinner.tsx";
import { Icon } from "../icons/index.ts";
import { FieldDescription, FieldErrorText, FieldGroup, FieldLabel } from "../shared/field.tsx";
import { ResponsiveOverlay } from "../shared/responsive-overlay.tsx";
import { optionFor } from "./option.tsx";
import type { ChoiceFieldProps } from "./types.ts";
import "./select.css";

export interface SelectProps
  extends ChoiceFieldProps,
    Omit<AriaSelectProps<object>, "children" | "className"> {}

/**
 * A labelled choice from a list. The trigger is a button that opens a listbox
 * beside it, or a bottom sheet on a phone. It keeps React Aria's behaviour:
 * arrow keys, type-ahead, Escape to close, focus returned to the trigger, and
 * a native `select` behind it so a form posts the chosen key by `name`.
 */
export function Select({
  label,
  description,
  errorMessage,
  necessity,
  items,
  children,
  isPending,
  loadingLabel,
  className,
  ...props
}: SelectProps) {
  // On a phone, focus lands on an option, not the list, even after a tap.
  const narrow = useIsNarrow();
  // React Aria's Select has no read-only state, so a locked form disables it.
  // If it had focus, focus moves to the form's submit button, not to the page.
  const locked = useFormLock();
  const root = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  const lockedNow = useRef(locked);
  lockedNow.current = locked;
  useLayoutEffect(() => {
    if (!locked || !hadFocus.current) return;
    hadFocus.current = false;
    // A pending submit button is not type=submit while it is pending, so look for either.
    const form = root.current?.closest("form");
    (
      form?.querySelector<HTMLElement>("button[data-pending]") ??
      form?.querySelector<HTMLElement>("button[type=submit]")
    )?.focus();
  }, [locked]);
  return (
    <AriaSelect
      {...props}
      ref={root}
      isDisabled={props.isDisabled || locked}
      onFocusChange={(isFocused) => {
        // Disabling the trigger blurs it; that is not the person leaving.
        if (isFocused || !lockedNow.current) hadFocus.current = isFocused;
        props.onFocusChange?.(isFocused);
      }}
      className={className ? `dc-field dc-select ${className}` : "dc-field dc-select"}
    >
      {({ isInvalid, isDisabled }) => (
        <>
          <FieldLabel necessity={necessity}>{label}</FieldLabel>
          <GroupContext.Provider value={{ isInvalid, isDisabled }}>
            <FieldGroup
              isPending={isPending}
              suffix={isPending ? <Spinner label={loadingLabel} /> : undefined}
            >
              <Button className="dc-select-button">
                <SelectValue className="dc-select-value" />
                <Icon icon={ChevronDown} size="sm" className="dc-select-chevron" />
              </Button>
            </FieldGroup>
          </GroupContext.Provider>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrorText>{errorMessage}</FieldErrorText>
          <ResponsiveOverlay isCollectionField label={label}>
            <ListBox className="dc-listbox" items={items} autoFocus={narrow ? "first" : undefined}>
              {items ? optionFor : children}
            </ListBox>
          </ResponsiveOverlay>
        </>
      )}
    </AriaSelect>
  );
}
