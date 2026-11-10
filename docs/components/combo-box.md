# ComboBox

A text input with a list of options that narrows as the person types, built on React Aria's
`ComboBox`. It shares `Select`'s options, sections, field anatomy and props (see its page), and
adds typing, filtering and custom values.

```tsx
import { ComboBox } from "deasil-components";

<ComboBox
  label="Country"
  name="country"
  items={[
    { id: "ca", label: "Canada" },
    { id: "fr", label: "France" },
  ]}
/>

<ComboBox label="Country or territory" items={items} allowsCustomValue />
```

## Anatomy

```
.dc-field.dc-combobox                data-open, data-invalid, data-disabled, data-readonly, data-required
  .dc-field-label
  .dc-field-group                    the box; aria-busy while pending
    .dc-field-input                  the combobox input (wide screens)
    .dc-combobox-button              the chevron button (wide screens)
    .dc-select-button                shows the text and opens the sheet (phones)
    .dc-field-adornment              the spinner while pending
  .dc-field-description, .dc-field-error

Wide screens:  .dc-popover > .dc-listbox
Phones:        .dc-sheet-overlay > .dc-sheet > .dc-sheet-dialog > .dc-sheet-content
                 > .dc-sheet-input > .dc-field-input, then .dc-listbox
```

Options and sections are the same as `Select`'s (`.dc-option`, `.dc-option-section`).

## Props

`label`, `items`, `children`, `description`, `errorMessage`, `necessity`, `isPending`,
`loadingLabel`, `placeholder` and `className` behave as on `Select`. Every other prop keeps React
Aria's name: `selectedKey`, `defaultSelectedKey`, `onSelectionChange`, `inputValue`,
`defaultInputValue`, `onInputChange`, `allowsCustomValue`, `menuTrigger`, `isDisabled`,
`isReadOnly`, `isRequired`, `isInvalid`, `name`, `formValue` and so on.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | as `Select` | | Filtered by React Aria's default: a "contains" match for the active language, ignoring case and accents. They are passed as `defaultItems`. |
| `allowsCustomValue` | `boolean` | `false` | Lets text that matches nothing stand. A form then posts the text under `name`. |

When nothing matches, the list shows "No matches" in the active language.

## Variants

| State | Behaviour |
|---|---|
| Required | The input is `required`; `necessity` says so in words. |
| Invalid | Danger border; the error text is shown and linked to the input. |
| Disabled | Dimmed and not focusable. |
| Read only | Focusable and announced as read-only; the text cannot change. |
| Pending | A spinner after the chevron, and `aria-busy` on the box. |

**Phones.** The bottom sheet would cover the input, so on a phone the field in the page shows the
current text and opens the sheet, and the combobox's input sits inside the sheet, above the list.
It is the same input, so typing filters the list below it, the arrow keys move through the options
while focus stays in the input, Enter chooses, and Escape closes. Opening puts focus in that
input; choosing an option fills the field and closes the sheet, and focus returns to the field. The
input is not shown in the page at phone width, so a visually hidden stand-in input follows the text:
it posts a `name` with `allowsCustomValue` and carries native `required` validation. Submitting an
empty required field is blocked, the error is shown, the field is marked invalid and focus moves
to it. The field in the page is a `combobox` named by the label and the current value, with
`aria-required`, `aria-invalid` and the description and error linked, and pressing the label opens
the sheet.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: the input is drawn as a field, so it follows the rules for TextField, and its border turns `Highlight` while the list is open. The button that opens the list turns `Highlight` with `HighlightText` when hovered or pressed. Options are `Highlight` with `HighlightText` when hovered, focused or chosen, and `GrayText` when disabled. On a phone the sheet has a `CanvasText` border, and its search input takes a `Highlight` border and outline when it has focus.

## Departures

This component is new. The phone sheet moves the combobox's input rather than adding a second
one, so there is only one combobox to hear, and an empty result is a message from the library's
own words in five languages.
