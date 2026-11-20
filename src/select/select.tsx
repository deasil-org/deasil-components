import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import {
  Button,
  GroupContext,
  type Key,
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
import { optionFor, SelectOption } from "./option.tsx";
import type { ChoiceFieldProps } from "./types.ts";
import "./select.css";

export interface SelectProps
  extends ChoiceFieldProps,
    Omit<AriaSelectProps<object>, "children" | "className"> {
  /**
   * Adds an entry, first in the list and in these words, that chooses nothing.
   * It shows while nothing is chosen; choosing it reports `null` and a form
   * posts an empty value. For a field that may be left empty, so not with
   * `isRequired`.
   */
  emptyOption?: string;
}

// The empty entry's key. React Aria has no entry without one, and a form posts
// a key as it is, so the empty string posts as nothing chosen.
const EMPTY = "";
const toKey = (key: Key | null | undefined) => (key === null ? EMPTY : key);
const fromKey = (key: Key | null) => (key === EMPTY ? null : key);

/** React Aria's value props with the empty entry standing for null, in both its older and newer names. */
function emptyValueProps(props: Omit<AriaSelectProps<object>, "children" | "className">) {
  const controlled = props.selectedKey !== undefined || props.value !== undefined;
  return {
    ...(props.selectedKey !== undefined ? { selectedKey: toKey(props.selectedKey) } : {}),
    ...(props.value !== undefined ? { value: toKey(props.value as Key | null) } : {}),
    ...(!controlled && props.defaultValue !== undefined ? { defaultValue: toKey(props.defaultValue as Key | null) } : {}),
    ...(!controlled && props.defaultValue === undefined ? { defaultSelectedKey: toKey(props.defaultSelectedKey) ?? EMPTY } : {}),
    onSelectionChange: props.onSelectionChange && ((key: Key | null) => props.onSelectionChange!(fromKey(key))),
    onChange: props.onChange && ((value: unknown) => (props.onChange as (value: Key | null) => void)(fromKey(value as Key | null))),
  };
}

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
  emptyOption,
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
      {...(emptyOption === undefined ? {} : emptyValueProps(props))}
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
            <ListBox
              className="dc-listbox"
              items={items && emptyOption !== undefined ? [{ id: EMPTY, label: emptyOption }, ...items] : items}
              autoFocus={narrow ? "first" : undefined}
            >
              {items ? (
                optionFor
              ) : emptyOption === undefined ? (
                children
              ) : (
                <>
                  <SelectOption id={EMPTY} label={emptyOption} />
                  {children}
                </>
              )}
            </ListBox>
          </ResponsiveOverlay>
        </>
      )}
    </AriaSelect>
  );
}
