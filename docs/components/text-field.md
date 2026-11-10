# TextField

A labelled single-line or multi-line text input, built on React Aria's `TextField`. It renders a
native `input` or `textarea`, so a form posts it by `name` as usual, and React Aria ties the label,
description and error to it for assistive technology. `SearchField` and `NumberField` share its
anatomy and the props below; each has its own page.

```tsx
import { TextField } from "deasil-components";

<TextField label="Name" name="name" description="As it appears on invoices." />
<TextField label="Notes" multiline maxLength={280} />
<TextField label="Username" isPending isInvalid errorMessage="That name is taken." />
```

## Anatomy

```
.dc-field                          the field, a grid
  .dc-field-label                  the label, with .dc-field-necessity after it when asked
  .dc-field-group                  the box: border, focus ring, aria-busy while pending, data-valid
    .dc-field-adornment            the prefix
    .dc-field-input                the input or textarea
    .dc-field-adornment            the suffix, the spinner, and the check
  .dc-field-description            help text
  .dc-field-error                  the error, only while invalid
  .dc-character-count              only with maxLength
```

The box, not the input, draws the border and the focus ring, so a prefix, suffix and button sit
inside one outline. The field carries React Aria's `data-invalid`, `data-disabled`, `data-readonly`
and `data-required`; the box carries `data-hovered` and `data-focus-within`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | | Required. |
| `description` | `ReactNode` | | Help text, linked as the input's description. |
| `errorMessage` | `ReactNode \| (validation) => string` | | Shown only while invalid; replaces the browser's message. |
| `necessity` | `"required" \| "optional"` | | Writes the word after the label, in the active language. |
| `prefix`, `suffix` | `ReactNode` | | Inside the box, before and after the text. |
| `maxLength` | `number` | | Limits the input and shows "5 of 20 characters" as a polite live region. |
| `placeholder` | `string` | | |
| `multiline` | `boolean` | `false` | A textarea that grows up to eight lines. |
| `isPending` | `boolean` | `false` | A check is in progress. See below. |
| `loadingLabel` | `string` | "Loading" in the active language | The spinner's accessible name. |
| `showValid` | `boolean` | `false` | Marks a valid value with a check. See below. |
| `className` | `string` | | Added after `dc-field`. |

Every other prop keeps React Aria's name and is passed through: `value`, `defaultValue`,
`onChange`, `isDisabled`, `isReadOnly`, `isRequired`, `isInvalid`, `validate`, `type`, `name`,
`inputMode`, `autoComplete` and so on.

Key presses reach the surroundings: Escape in a field closes a Dialog, Modal or Drawer around it. A SearchField with
text clears it on Escape and keeps the key to itself; Escape on an empty one goes on. An `onKeyDown` you pass is called
first, and the key then goes on unless your handler calls `event.stopPropagation()`.

## Variants

The field has one look; its states are drawn from the same tokens in every theme.

| State | Behaviour |
|---|---|
| Disabled | Dimmed, not focusable. |
| Read only | Focusable, selectable and copyable; carries `readonly` and `aria-readonly`, and sits on `--dc-color-surface-raised`. |
| Invalid | Danger border, and the error is shown and linked with `aria-describedby`. |
| Pending | `aria-busy="true"` on the box, and a spinner replaces the suffix. |
| Valid | `data-valid` on the box, a success border and a check after the suffix. |

**Pending.** For a check in progress, such as "is this name taken?". The suffix gives way to a
spinner named "Loading" (or `loadingLabel`); the input stays editable.

**Valid.** `showValid` shows the check only after the field has been validated, never on first
render. A field counts as validated once the person has left it or pressed Enter in it; that is the
point at which React Aria's native validation also commits, so a bad value is already reported as
invalid by then. The check shows when the field has been validated, holds a value and is not
invalid. With `validationBehavior="aria"` the error appears as the person types, and the check
still waits for them to finish. An empty field never shows it.

**Text size.** The input reads `--dc-text-md`, which is 16px in every theme, so touch browsers do
not zoom the page on focus.

**Touch.** The box's minimum height is `--dc-control-height-md`, which the base stylesheet grows to
`--dc-touch-target` (44px) under `(pointer: coarse)`.

**Multi-line.** The textarea sizes itself to its text with `field-sizing: content`, between three
and eight lines, then scrolls. Browsers without `field-sizing` keep it at three lines and scroll
sooner; no script runs for it.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: the field's box keeps its border and turns it `Highlight` when hovered or focused; focus also draws a `Highlight` outline. A field in error has a dashed border with a second dashed line just inside it, so it reads as invalid without colour, and the error text stays. A disabled field is `GrayText`, a read-only one has a dotted border, and the placeholder is `GrayText`. The clear and step buttons turn `Highlight` with `HighlightText` when hovered or pressed, and the divider before the steppers is `ButtonText`.

## Departures

Compared with the earlier version:

- The label, description, error, prefix, suffix and count are props, where the earlier field had a
  label, description and error only.
- The ring is drawn on the box around the whole control, not on the input.
- The text is 16px from `--dc-text-md` rather than 15px, and the height is a token that grows to 44px
  on touch.
- `name` is optional, `multiline` is new, and so are `isPending` and `showValid`.
- Colours, radii, spacing and the disabled opacity are tokens.
