# CodeField

The code from an authenticator app, in a text field marked as a one-time code. A password manager
or the phone's keyboard can fill it, and with `autoSubmit` the form sends itself once the whole
code is in.

```tsx
<CodeField name="code" label="Authentication code" autoSubmit />
<CodeField name="code" label="Authentication code" errorMessage="That code was not right." />
```

## Anatomy

It is a required [TextField](text-field.md) with `autocomplete="one-time-code"`,
`inputmode="numeric"` and `minlength` set to the code's length, so it has the same label,
description and error as every field. It shows no character count.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` | | The name the form posts. |
| `label` | `ReactNode` | | Required. |
| `description` | `ReactNode` | | Help text. |
| `necessity` | `"required" \| "optional"` | | Words after the label. |
| `autoSubmit` | `boolean` | `false` | Sends the form when all digits are in. |
| `length` | `number` | `6` | How many digits the code has. |
| `autoFocus` | `boolean` | `false` | |
| `isDisabled` | `boolean` | `false` | |
| `errorMessage` | `ReactNode` | | Shows the field as invalid with this text, such as a server's "wrong code". |

## Variants

**Digits only.** Typing, pasting and filling all keep only digits, up to the length: pasting
"123 456" gives "123456", and that is what the form posts.

**Auto-submit.** The form is sent after the value is updated, by `requestSubmit`, so validation
and the form's own `onSubmit` run as for a press of the button. Without the page's script, the
form's own submit button sends the code.

**Errors.** An empty field shows the library's "Fill in this field" on submit, and a short code
shows "Use at least 6 characters", in the active language. A given `errorMessage` replaces them.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: a CodeField is a TextField, so it follows the same rules. The field's box keeps its border and turns it `Highlight` when hovered or focused; focus also draws a `Highlight` outline. A field in error has a dashed border with a second dashed line just inside it, so it reads as invalid without colour, and the error text stays. A disabled field is `GrayText`, a read-only one has a dotted border, and the placeholder is `GrayText`.

## Departures

- The field keeps digits only and limits them to the code's length, where the earlier version
  allowed seven characters of any kind, so a space could be typed. The posted value is the clean
  digits.
- `length`, `description`, `necessity` and `isDisabled` are new.
- The auto-submit runs once the cleaned value is in the field, not while it is being typed.
