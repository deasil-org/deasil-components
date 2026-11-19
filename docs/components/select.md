# Select

A labelled choice from a list, built on React Aria's `Select`. The trigger is a button that opens
a listbox beside it, or a bottom sheet at 600px and narrower. It keeps React Aria's behaviour:
arrow keys, type-ahead, Escape to close, focus returned to the trigger, and a native `select`
behind it so a form posts the chosen key by `name`. `ComboBox` shares its options and field
anatomy; see its page for the typed variant.

```tsx
import { Mail } from "lucide-react";
import { Select, SelectOption, SelectSection } from "deasil-components";

<Select
  label="Contact by"
  name="channel"
  items={[
    { id: "email", label: "Email", icon: Mail },
    { id: "chat", label: "Chat", description: "Replies within the hour" },
  ]}
/>

<Select label="Region">
  <SelectSection title="Americas">
    <SelectOption id="ca" label="Canada" />
  </SelectSection>
</Select>
```

## Anatomy

```
.dc-field.dc-select                  data-open, data-invalid, data-disabled, data-required
  .dc-field-label                    with .dc-field-necessity when asked
  .dc-field-group                    the box; aria-busy while pending
    .dc-select-button                the trigger
      .dc-select-value               the chosen option (icon and label), or the placeholder
      .dc-select-chevron
    .dc-field-adornment              the spinner while pending
  .dc-field-description, .dc-field-error

Wide screens:  .dc-popover > .dc-listbox
Phones:        .dc-sheet-overlay > .dc-sheet > .dc-sheet-dialog > .dc-listbox

.dc-listbox
  .dc-option-section > .dc-option-section-title, .dc-option
  .dc-option                         data-selected, data-focused, data-disabled
    .dc-option-icon, .dc-option-text (.dc-option-label, .dc-option-description), .dc-option-check
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. Names the field, the listbox and, on a phone, the sheet. |
| `items` | `{ id: string; label: string; description?: string; icon?: LucideIcon; lang?: string }[]` | | The options as data. `lang` is the language the label is written in: a BCP 47 tag such as `fr`. |
| `children` | `SelectOption` and `SelectSection` | | The options, for lists with sections. Use `items` or `children`. |
| `description` | `ReactNode` | | Help text, linked as the trigger's description. |
| `errorMessage` | `ReactNode \| (validation) => string` | | Shown only while invalid. |
| `necessity` | `"required" \| "optional"` | | Writes the word after the label, in the active language. |
| `placeholder` | `string` | React Aria's own "Select an item" | Shown until something is chosen. |
| `emptyOption` | `string` | | Adds an entry, first and in these words, that chooses nothing. See below. |
| `isPending` | `boolean` | `false` | Shows a spinner after the trigger and marks the box `aria-busy`. |
| `loadingLabel` | `string` | "Loading" in the active language | The spinner's accessible name. |
| `className` | `string` | | Added after `dc-field dc-select`. |

Every other prop keeps React Aria's name: `selectedKey`, `defaultSelectedKey`,
`onSelectionChange`, `isDisabled`, `isRequired`, `isInvalid`, `validate`, `name`, `autoFocus` and
so on. `SelectOption` takes `id`, `label`, `description`, `icon`, `lang` and `isDisabled`. `SelectSection`
takes a `title`.

**An entry that chooses nothing.** React Aria's Select cannot go back to nothing once something
is chosen. `emptyOption` adds an entry for it, first in the list and in its words, such as "None".
It shows while nothing is chosen, in place of the placeholder; choosing it reports `null` to
`onSelectionChange` and `onChange`, and a form posts an empty value under `name`. A controlled
`null` shows it too. It is for a field that may be left empty, so not with `isRequired`.

**Naming.** The trigger is named by the chosen value and then the label ("France Country"), as React
Aria names it, so a screen reader says what is chosen first. Look it up by the label with a pattern,
such as `{ name: /Country/ }`.

`lang` is set on the option and on its label, so a screen reader says a name such as "Deutsch" in
the right language even on a page in another. The chosen option is shown in the trigger by the same
markup, so the trigger's displayed value carries `lang` too. `LanguageSelect` sets it from each
locale's `id`. An option without `lang` sets none and takes the page's language.

## Variants

The field has one look; its states are drawn from the same tokens in every theme.

| State | Behaviour |
|---|---|
| Open | The box takes the accent border and the chevron turns over. |
| Required | `isRequired` is validated with the form; `necessity` says so in words. |
| Invalid | Danger border; the error text is shown and linked to the trigger. |
| Disabled | Dimmed, not focusable, does not open. |
| Pending | A spinner after the trigger, and `aria-busy` on the box. |

The chosen option carries a check and a heavier label, so it is never shown by colour alone.
Options are `--dc-control-height-md` tall, and at least `--dc-touch-target` under
`(pointer: coarse)`.

**Phones.** At 600px and narrower the list is a bottom sheet holding a labelled dialog around the
listbox. Opening it puts focus on the chosen option, or on the first option when nothing is
chosen, even after a tap. Escape or a press outside closes it and returns focus to the trigger.
The server and the first render draw the popover, so the sheet appears after mount.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: the trigger is drawn as a field: its border turns `Highlight` while the list is open or the trigger is hovered or focused, and the placeholder is `GrayText`. An invalid or disabled trigger follows the same rules as TextField. In the list, the hovered, focused or chosen option is `Highlight` with `HighlightText`, a disabled one is `GrayText`, and a chosen, disabled one keeps its check mark on `Canvas`, so it does not read as available. On a phone the sheet has a `CanvasText` border and its handle is `CanvasText`.

## Departures

Compared with the earlier version:

- It opens as a bottom sheet on phones instead of a popover over the page.
- It takes options as data with an optional icon and description, or as children with sections.
- The key is not narrowed to a string: `selectedKey` and `onSelectionChange` keep React Aria's
  types. `hideLabel` is not offered; the label is always shown.
- The label, description, error, necessity and pending spinner share the text fields' anatomy.
- The box, radii, heights, spacing, motion and disabled opacity are tokens, and the touch target
  is 44px under a coarse pointer, where the earlier version fixed it at 44px always.
- There is no read-only state: React Aria's `Select` has none. Use `ComboBox` with `isReadOnly`,
  or show the value as text.
- Because there is no read-only state, a form that locks its fields while pending (`lockWhilePending`) disables the Select instead
  and moves focus to the submit button, and the disabled, read-only and invalid story shows it disabled in the read-only column.
  A disabled Select cannot be focused or announced as read-only, so where the value must stay readable by keyboard, use `ComboBox`.
