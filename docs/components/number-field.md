# NumberField

A number input with step buttons, built on React Aria's `NumberField`. It takes the props of
`TextField` (see its page) except `maxLength`, `multiline` and `value` as text.

```tsx
import { NumberField } from "deasil-components";

<NumberField label="Seats" defaultValue={3} minValue={1} maxValue={50} />
<NumberField label="Price" formatOptions={{ style: "currency", currency: "USD" }} />
```

## Anatomy

```
.dc-field
  .dc-field-label
  .dc-field-group
    .dc-field-adornment            prefix
    .dc-field-input                the input
    .dc-field-steppers
      .dc-field-stepper            decrease
      .dc-field-stepper            increase
    .dc-field-adornment            suffix, spinner, check
  .dc-field-description, .dc-field-error
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value`, `defaultValue`, `onChange` | `number` | | The value is a number, or `NaN` when empty. |
| `minValue`, `maxValue`, `step` | `number` | | Keyboard, buttons and wheel stay within them. |
| `formatOptions` | `Intl.NumberFormatOptions` | | Passed through: currency, percent, units, decimals. Shown in the active language. |
| `inputMode` | `"numeric" \| "decimal" \| "text"` | chosen from the format | Passed to the input. |
| `autoComplete` | `string` | | Passed to the input. |

The shared props (`label`, `description`, `errorMessage`, `necessity`, `prefix`, `suffix`,
`isPending`, `showValid`, `placeholder`) behave as on `TextField`. Every other prop keeps React
Aria's name.

## Variants

Arrow Up and Down, Page Up and Down, Home and End step the value, and so do the buttons. The
buttons are named by React Aria in the active language ("Increase", "Decrease"), and are disabled
at the limits. Each is `--dc-control-height-sm` square, and at least `--dc-touch-target` (44px) wide
and tall under `(pointer: coarse)`.

Validity (`showValid`) counts a value as present when it is a number.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: The field frame is shared with TextField. The field's box keeps its border and turns it `Highlight` when hovered or focused; focus also draws a `Highlight` outline. A field in error has a dashed border with a second dashed line just inside it, so it reads as invalid without colour, and the error text stays. A disabled field is `GrayText`, a read-only one has a dotted border, and the placeholder is `GrayText`. The step buttons turn `Highlight` with `HighlightText` when hovered or pressed, a disabled one is `GrayText`, and the divider before them is `ButtonText`.

## Departures

Compared with the earlier version: this component is new. The steppers sit together at the end of
the box, inside the same outline as the text, and grow to the touch target on coarse pointers.
