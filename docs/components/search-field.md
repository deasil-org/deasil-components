# SearchField

A text field for searching, built on React Aria's `SearchField`. It takes every prop of
`TextField` (see its page) and adds a magnifier and a clear button.

```tsx
import { SearchField } from "deasil-components";

<SearchField label="Search pages" onSubmit={run} />
```

## Anatomy

```
.dc-field
  .dc-field-label
  .dc-field-group
    .dc-field-adornment            the magnifier, or your prefix
    .dc-field-input                the input, type="search"
    .dc-field-clear                only while there is text
    .dc-field-adornment            suffix, spinner, check
  .dc-field-description, .dc-field-error, .dc-character-count
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `clearLabel` | `string` | "Clear" in the active language | The clear button's accessible name. |
| `prefix` | `ReactNode` | a magnifier | Replaces the magnifier. |
| `onSubmit` | `(value: string) => void` | | Called on Enter. |
| `onClear` | `() => void` | | Called when the text is cleared by the button or Escape. |

The shared props (`label`, `description`, `errorMessage`, `necessity`, `suffix`, `maxLength`,
`isPending`, `showValid`, `placeholder`) behave as on `TextField`. Every other prop keeps React
Aria's name.

## Variants

The clear button appears only once there is text, is removed from the tab order (Escape does the
same from the keyboard) and returns focus to the input. It is `--dc-control-height-sm` square, and
`--dc-touch-target` under `(pointer: coarse)`.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: the field frame is shared with TextField. The field's box keeps its border and turns it `Highlight` when hovered or focused; focus also draws a `Highlight` outline. A field in error has a dashed border with a second dashed line just inside it, so it reads as invalid without colour, and the error text stays. A disabled field is `GrayText`, a read-only one has a dotted border, and the placeholder is `GrayText`. The clear button turns `Highlight` with `HighlightText` when hovered or pressed.

## Departures

Compared with the earlier version: this component is new. The clear button's name comes from the
library's own words in five languages rather than from React Aria's, and the magnifier is drawn
from the icon set.
