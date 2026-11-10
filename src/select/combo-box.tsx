import { ChevronDown } from "lucide-react";
import { useFormLock } from "../shared/form-pending.ts";
import { type ReactNode, type RefObject, useContext, useEffect, useId, useRef, useState } from "react";
import {
  Button,
  ComboBox as AriaComboBox,
  type ComboBoxProps as AriaComboBoxProps,
  ComboBoxStateContext,
  Input,
  InputContext,
  LabelContext,
  ListBox,
  PopoverContext,
  TextContext,
  useSlottedContext,
} from "react-aria-components";
import { Spinner } from "../button/spinner.tsx";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { FieldDescription, FieldErrorText, FieldGroup, FieldLabel } from "../shared/field.tsx";
import { ResponsiveOverlay } from "../shared/responsive-overlay.tsx";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import { optionFor } from "./option.tsx";
import type { ChoiceFieldProps } from "./types.ts";
import "./select.css";

export interface ComboBoxProps
  extends ChoiceFieldProps,
    Omit<AriaComboBoxProps<object>, "children" | "className" | "items" | "defaultItems"> {
  placeholder?: string;
}

/**
 * A text input with a list of options that narrows as the person types. React
 * Aria filters the options (a "contains" match for the active language) and
 * runs the keyboard behaviour; `allowsCustomValue` lets the text stand when
 * nothing matches. On a phone the field opens a bottom sheet with its own text
 * input and the list, so the person types and sees the results together.
 */
export function ComboBox({
  label,
  description,
  errorMessage,
  necessity,
  items,
  children,
  isPending,
  loadingLabel,
  placeholder,
  className,
  ...props
}: ComboBoxProps) {
  const locked = useFormLock();
  // On a phone the input is in the sheet, so a required field is checked by a
  // stand-in input beside the trigger; its message is kept here.
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const phoneButton = useRef<HTMLButtonElement>(null);
  return (
    <AriaComboBox
      {...props}
      isReadOnly={props.isReadOnly || locked}
      isInvalid={phoneError !== null ? true : props.isInvalid}
      defaultItems={items}
      allowsEmptyCollection
      className={className ? `dc-field dc-combobox ${className}` : "dc-field dc-combobox"}
    >
      {({ isInvalid, isReadOnly, isDisabled, isRequired }) => (
        <>
          <FieldLabel necessity={necessity}>{label}</FieldLabel>
          <FieldGroup
            isPending={isPending}
            suffix={isPending ? <Spinner label={loadingLabel} /> : undefined}
          >
            <ComboBoxControl
              placeholder={placeholder}
              isReadOnly={isReadOnly}
              isDisabled={isDisabled}
              isRequired={isRequired && props.validationBehavior !== "aria"}
              onPhoneInvalid={setPhoneError}
              buttonRef={phoneButton}
              describedBy={{ description: Boolean(description), error: isInvalid }}
              hiddenName={props.allowsCustomValue || props.formValue === "text" ? props.name : undefined}
            />
          </FieldGroup>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrorText>{errorMessage ?? phoneError}</FieldErrorText>
          <ResponsiveOverlay isCollectionField label={label} returnFocusRef={phoneButton}>
            <ComboBoxPopup placeholder={placeholder}>{items ? optionFor : children}</ComboBoxPopup>
          </ResponsiveOverlay>
        </>
      )}
    </AriaComboBox>
  );
}

/**
 * What sits inside the box. On a wide screen it is the combobox's own input
 * and its chevron button. On a phone the input moves into the sheet, and the
 * box holds a button that shows the current text and opens it.
 */
// Present for the form but invisible and out of the way. Not display:none or
// read-only, either of which would exempt it from validation.
const HIDDEN = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  border: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  opacity: 0,
  pointerEvents: "none",
} as const;

type PhoneProps = {
  placeholder?: string;
  isReadOnly: boolean;
  isDisabled: boolean;
  /** Native required validation is on: the stand-in input is required. */
  isRequired: boolean;
  onPhoneInvalid: (message: string | null) => void;
  /** The phone trigger, which the sheet returns focus to. */
  buttonRef: RefObject<HTMLButtonElement | null>;
  describedBy: { description: boolean; error: boolean };
  hiddenName?: string;
};

function ComboBoxControl({
  placeholder,
  isReadOnly,
  isDisabled,
  isRequired,
  onPhoneInvalid,
  buttonRef,
  describedBy,
  hiddenName,
}: PhoneProps) {
  const narrow = useIsNarrow();
  const state = useContext(ComboBoxStateContext);
  if (narrow && state) {
    return (
      <PhoneTrigger
        placeholder={placeholder}
        isReadOnly={isReadOnly}
        isDisabled={isDisabled}
        isRequired={isRequired}
        onPhoneInvalid={onPhoneInvalid}
        buttonRef={buttonRef}
        describedBy={describedBy}
        hiddenName={hiddenName}
      />
    );
  }
  return (
    <>
      <Input
        className="dc-field-input"
        placeholder={placeholder}
        aria-readonly={isReadOnly || undefined}
      />
      <Button className="dc-combobox-button">
        <Icon icon={ChevronDown} size="sm" className="dc-select-chevron" />
      </Button>
    </>
  );
}

function PhoneTrigger({
  placeholder,
  isReadOnly,
  isDisabled,
  isRequired,
  onPhoneInvalid,
  buttonRef,
  describedBy,
  hiddenName,
}: PhoneProps) {
  const state = useContext(ComboBoxStateContext)!;
  const t = useStrings();
  const id = useId();
  const labelId = (useSlottedContext(LabelContext) as { id?: string } | null)?.id;
  const descriptionId = (useSlottedContext(TextContext, "description") as { id?: string } | null)?.id;
  const errorId = (useSlottedContext(TextContext, "errorMessage") as { id?: string } | null)?.id;
  const inputId = (useSlottedContext(InputContext) as { id?: string } | null)?.id;
  const valueId = useId();
  const text = state.inputValue;
  // While the sheet is closed the trigger takes the input's id, so pressing the
  // label reaches it; the input needs the id back while the sheet is open.
  const buttonId = state.isOpen || !inputId ? id : inputId;
  useEffect(() => {
    if (text) onPhoneInvalid(null);
  }, [text, onPhoneInvalid]);
  const describedByIds = [
    describedBy.description ? descriptionId : undefined,
    describedBy.error ? errorId : undefined,
  ].filter(Boolean);
  return (
    <>
      {/* A native button, not RAC Button, which drops aria-required and aria-invalid. Its role is combobox, the role that allows them. A plain click handler also answers a press on the label. */}
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        id={buttonId}
        className="dc-select-button"
        disabled={isDisabled}
        onClick={() => {
          if (!isReadOnly) state.open(null, "manual");
        }}
        aria-haspopup="dialog"
        aria-expanded={state.isOpen}
        aria-required={isRequired || undefined}
        aria-invalid={describedBy.error || undefined}
        aria-labelledby={labelId ? `${labelId} ${valueId}` : undefined}
        aria-describedby={describedByIds.length ? describedByIds.join(" ") : undefined}
      >
        <span id={valueId} className="dc-select-value" data-placeholder={text ? undefined : ""}>
          {text || placeholder}
        </span>
        <Icon icon={ChevronDown} size="sm" className="dc-select-chevron" />
      </button>
      <input
        className="dc-combobox-proxy"
        style={HIDDEN}
        tabIndex={-1}
        aria-hidden="true"
        name={hiddenName}
        value={text}
        onChange={() => {}}
        required={isRequired}
        disabled={isDisabled}
        onInvalid={(event) => {
          event.preventDefault();
          onPhoneInvalid(
            event.currentTarget.validity.valueMissing
              ? t("validation.required")
              : event.currentTarget.validationMessage,
          );
          buttonRef.current?.focus();
        }}
      />
    </>
  );
}

/**
 * The overlay's contents. On a phone it starts with the text input that the
 * combobox owns, so typing there filters the list below it.
 */
function ComboBoxPopup({
  placeholder,
  children,
}: {
  placeholder?: string;
  children: ReactNode | ((item: never) => ReactNode);
}) {
  const narrow = useIsNarrow();
  const t = useStrings();
  const state = useContext(ComboBoxStateContext);
  const popover = useSlottedContext(PopoverContext) as { ref?: RefObject<HTMLDivElement | null> } | null;
  const list = (
    <ListBox
      className="dc-listbox"
      renderEmptyState={() => <div className="dc-listbox-empty">{t("noMatches")}</div>}
    >
      {children as never}
    </ListBox>
  );
  if (!(narrow && state)) return list;
  // The combobox hides everything outside its input and its popover from
  // assistive technology while open. The sheet is not a Popover, so it hands
  // the combobox the element that holds the input and the list instead.
  return (
    <div ref={popover?.ref} className="dc-sheet-content">
      <SheetInput placeholder={placeholder} />
      {list}
    </div>
  );
}

/**
 * The sheet's text input. It is the combobox's input, so the arrow keys, Enter
 * and Escape work as on a wide screen. Its box is a plain element, not a
 * `Group`, because the combobox positions its popover from the one `Group`.
 */
function SheetInput({ placeholder }: { placeholder?: string }) {
  const state = useContext(ComboBoxStateContext)!;
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  });
  // Focused once the sheet has settled, not with the autoFocus attribute: that
  // focuses during the mount, before an enclosing modal's focus trap knows the
  // sheet is part of it, and the trap would pull focus back and close the sheet.
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  // The input is removed with the sheet without a blur, so tell the combobox
  // it has lost focus.
  useEffect(() => () => latest.current.setFocused(false), []);
  return (
    <div className="dc-field-group dc-sheet-input">
      <Input ref={input} className="dc-field-input" placeholder={placeholder} />
    </div>
  );
}
