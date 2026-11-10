# Checkbox, CheckboxGroup, RadioGroup and Switch

Four controls for choosing, built on React Aria's `Checkbox`, `CheckboxGroup`, `RadioGroup` and
`Switch`. Each renders a native input, so a form posts it by `name` as usual and the keyboard,
focus and screen-reader behaviour are the platform's.

```tsx
import { Checkbox, CheckboxGroup, Radio, RadioGroup, Switch } from "deasil-components";

<Checkbox name="news" description="At most one email a month.">Send me news</Checkbox>

<CheckboxGroup label="Notify me by" necessity="optional">
  <Checkbox value="email">Email</Checkbox>
  <Checkbox value="sms">Text message</Checkbox>
</CheckboxGroup>

<RadioGroup label="Plan" name="plan" necessity="required" defaultValue="free">
  <Radio value="free" description="No cost.">Free</Radio>
  <Radio value="pro">Pro</Radio>
</RadioGroup>

<Switch name="alerts">Traffic alerts</Switch>
```

## Anatomy

```
.dc-check                       one control and its text, a grid
  .dc-checkbox | .dc-radio | .dc-switch    the label row: the whole row is the target
    .dc-checkbox-box | .dc-radio-dot | .dc-switch-track    the drawn control
    .dc-check-label             the label text
  .dc-check-description         help text under the label
  .dc-check-error               Checkbox only: the error, while invalid

.dc-checkbox-group | .dc-radio-group    a group, a grid
  .dc-field-label               the group's label, with .dc-field-necessity when asked
  .dc-field-description         the group's help text
  .dc-check-options             the controls
  .dc-field-error               the error, only while invalid
```

The label row carries React Aria's `data-selected`, `data-indeterminate`, `data-invalid`,
`data-disabled`, `data-readonly`, `data-hovered`, `data-pressed` and `data-focus-visible`.

## Props

`Checkbox`, `Radio` and `Switch`:

| Prop | Type | Notes |
|---|---|---|
| `children` | `ReactNode` | Required. The label. |
| `description` | `ReactNode` | Help text under the label. It describes the control and is not part of its name. |
| `errorMessage` | `ReactNode \| (validation) => string` | `Checkbox` only. Shown whenever the checkbox is invalid, whether `isInvalid` is set or validation (`validate`, or `isRequired`) found a problem; falls back to the validation message. Linked with `aria-describedby`. |

`CheckboxGroup` and `RadioGroup`:

| Prop | Type | Notes |
|---|---|---|
| `label` | `ReactNode` | Required. |
| `description` | `ReactNode` | Help text, linked as the group's description. |
| `errorMessage` | `ReactNode \| (validation) => string` | Shown only while the group is invalid. |
| `necessity` | `"required" \| "optional"` | Writes the word after the label, in the active language. |

Every other prop keeps React Aria's name and is passed through: `value`, `defaultValue`,
`isSelected`, `defaultSelected`, `isIndeterminate`, `onChange`, `isDisabled`, `isReadOnly`,
`isRequired`, `isInvalid`, `name`, `orientation` and so on. `RadioGroup` takes a `name`, and
`Radio` a `value`.

## Variants

The controls have one look each. They take no `variant`, `tone` or `size`: the accent is the only
colour a chosen control uses, and the box, ring and track are one size.

| State | Behaviour |
|---|---|
| Selected | Checkbox shows a check; radio shows a thick accent ring; switch moves its thumb to the far end. |
| Indeterminate | Checkbox shows a minus. It is set by the caller, usually for a "select all". |
| Required | Checkbox and groups: native `required`; a group takes `necessity` to say so in words. |
| Invalid | Danger border, and the error text is shown and linked with `aria-describedby`. |
| Disabled | Dimmed, not focusable. |
| Read only | Focusable and announced as read-only, and cannot change. |

Selected, indeterminate and invalid never rely on colour alone: each has a glyph or position, and
invalid has its error text. The unchecked box, radio ring and switch track use
`--dc-color-border-strong`, which meets 3:1 against the surface.

**Touch.** The whole label row is the target. Under `(pointer: coarse)` it is at least
`--dc-touch-target` (44px) tall; otherwise `--dc-control-height-sm`.

**Switch.** A switch takes effect as it is flipped, so use it for settings that apply at once;
use a checkbox where the choice is saved later with a form. A switch has no required or invalid state.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: the box, the radio ring and the switch track are all drawn with a border, because fills are dropped. A chosen checkbox is `Highlight` with a `HighlightText` mark; a chosen radio is a `Highlight` ring around a `Canvas` centre; a chosen switch has a `Highlight` track and a `HighlightText` thumb, and an unchosen one has a `Canvas` track with a `ButtonText` thumb. Hovering turns a border `Highlight`. An invalid box or radio has a dashed border and a second dashed line inside it, and the error text stays. A disabled control is `GrayText`, a disabled chosen checkbox is filled `GrayText`, and none of them fade.

## Departures

Compared with the earlier version:

- `CheckboxGroup` is new, and `RadioGroup` and `CheckboxGroup` take `necessity`.
- The group label, description and error share the text fields' anatomy, so they read the same in
  a form.
- The group label is any node rather than a string, and `RadioGroup`'s `name` is optional.
- `Checkbox` takes an `errorMessage`, shown while it is invalid.
- The check and minus are drawn by the library's icon component.
- Sizes, radii, spacing, motion and the disabled opacity are tokens. The text is 16px from
  `--dc-text-md`.
- The touch target is the whole label row at 44px, where the earlier version had a fixed 32px row.
- Read-only is styled, and the switch thumb reverses in right-to-left text.
