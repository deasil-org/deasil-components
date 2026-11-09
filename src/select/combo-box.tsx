import { ChevronDown } from "lucide-react";
import { type ReactNode, type RefObject, useContext, useEffect, useId, useRef } from "react";
import {
  Button,
  ButtonContext,
  ComboBox as AriaComboBox,
  type ComboBoxProps as AriaComboBoxProps,
  ComboBoxStateContext,
  Input,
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
  return (
    <AriaComboBox
      {...props}
      defaultItems={items}
      allowsEmptyCollection
      className={className ? `dc-field dc-combobox ${className}` : "dc-field dc-combobox"}
    >
      {({ isInvalid, isReadOnly, isDisabled }) => (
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
              describedBy={{ description: Boolean(description), error: isInvalid }}
              hiddenName={props.allowsCustomValue || props.formValue === "text" ? props.name : undefined}
            />
          </FieldGroup>
          {description ? <FieldDescription>{description}</FieldDescription> : null}
          <FieldErrorText>{errorMessage}</FieldErrorText>
          <ResponsiveOverlay label={label}>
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
function ComboBoxControl({
  placeholder,
  isReadOnly,
  isDisabled,
  describedBy,
  hiddenName,
}: {
  placeholder?: string;
  isReadOnly: boolean;
  isDisabled: boolean;
  describedBy: { description: boolean; error: boolean };
  hiddenName?: string;
}) {
  const narrow = useIsNarrow();
  const state = useContext(ComboBoxStateContext);
  if (narrow && state) {
    return (
      <PhoneTrigger
        placeholder={placeholder}
        isReadOnly={isReadOnly}
        isDisabled={isDisabled}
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
  describedBy,
  hiddenName,
}: {
  placeholder?: string;
  isReadOnly: boolean;
  isDisabled: boolean;
  describedBy: { description: boolean; error: boolean };
  hiddenName?: string;
}) {
  const state = useContext(ComboBoxStateContext)!;
  const id = useId();
  const labelId = (useSlottedContext(LabelContext) as { id?: string } | null)?.id;
  const descriptionId = (useSlottedContext(TextContext, "description") as { id?: string } | null)?.id;
  const errorId = (useSlottedContext(TextContext, "errorMessage") as { id?: string } | null)?.id;
  const text = state.inputValue;
  const describedByIds = [
    describedBy.description ? descriptionId : undefined,
    describedBy.error ? errorId : undefined,
  ].filter(Boolean);
  return (
    <>
      <ButtonContext.Provider value={null}>
        <Button
          id={id}
          className="dc-select-button"
          aria-haspopup="dialog"
          aria-expanded={state.isOpen}
          aria-labelledby={labelId ? `${labelId} ${id}` : undefined}
          aria-describedby={describedByIds.length ? describedByIds.join(" ") : undefined}
          isDisabled={isDisabled}
          onPress={() => {
            if (!isReadOnly) state.open(null, "manual");
          }}
        >
          <span className="dc-select-value" data-placeholder={text ? undefined : ""}>
            {text || placeholder}
          </span>
          <Icon icon={ChevronDown} size="sm" className="dc-select-chevron" />
        </Button>
      </ButtonContext.Provider>
      {hiddenName ? <input type="hidden" name={hiddenName} value={text} /> : null}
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
  // The input is removed with the sheet without a blur, so tell the combobox
  // it has lost focus.
  useEffect(() => () => latest.current.setFocused(false), []);
  return (
    <div className="dc-field-group dc-sheet-input">
      <Input className="dc-field-input" placeholder={placeholder} autoFocus />
    </div>
  );
}
