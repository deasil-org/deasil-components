# Form and useErrorSummary

A form that checks its fields with React Aria's validation, shows each error in the library's own
words, and moves focus to the first invalid field when a submit fails. It wraps React Aria's
`Form`, so every field in it (text, number, select, checkboxes and the rest) reports to it.

```tsx
import { Form, TextField, FormActions, Button } from "deasil-components";

<Form onSubmit={save} isPending={saving} validationErrors={serverErrors}>
  <TextField label="Email" name="email" type="email" isRequired />
  <FormActions>
    <Button type="submit">Create account</Button>
  </FormActions>
</Form>
```

## Anatomy

```
form.dc-form                       data-label-placement, data-pending, aria-busy while pending
  ...fields, Fieldsets, FormMessage, FormActions
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `labelPlacement` | `"top" \| "side"` | `"top"` | `"side"` puts labels beside fields at 960px and up only. |
| `isPending` | `boolean` | `false` | Marks the form busy. Submit buttons inside it become pending, and a second submit is ignored. |
| `lockWhilePending` | `boolean` | `false` | Locks the fields while pending. Left off, the form stays editable. See Pending. |
| `validationBehavior` | `"native" \| "aria"` | `"native"` | See below. |
| `validationErrors` | `Record<string, string \| string[]>` | | Server errors, shown on the field with the same `name`. They clear when the person changes the value. |

Every other prop keeps React Aria's name: `onSubmit`, `onReset`, `action`, `method` and so on.

## Variants

**A lone button.** The form is a grid, which would stretch what is put straight in it. A button put
straight in it keeps its own width, as it does inside `FormActions`; a product that wants one across
the form sets that on its own class.

**When errors appear.** A field reports a problem when the person leaves it, and an untouched field
reports on submit. Nothing is reported while the first value is still being typed, so "ab" in an
email field is not an error until the person moves on.

**Validation behaviour.** The default is `"native"`: React Aria checks the browser's constraints
(`isRequired`, `type="email"`, `minLength`, `maxLength`, `pattern`) and your `validate` function,
and commits the result on blur, on change or on submit. With `"aria"`, a `validate` function is run
and shown on every keystroke, and the browser's built-in constraints are not checked at all, so
`isRequired` and `type="email"` produce no error. Choose `"aria"` only when every rule is a
`validate` function and showing it while typing is wanted.

**Default messages.** A field with no `errorMessage` of its own shows a sentence in the active
language that says what to do:

| Problem | English |
|---|---|
| empty | Fill in this field |
| not an email address | Enter an email address like name@example.com |
| too short | Use at least {min} characters |
| too long | Use no more than {max} characters |
| wrong pattern | Match the format asked for |
| below the minimum | Enter a value of {min} or more |
| above the maximum | Enter a value of {max} or less |

The words ship in English, French, Spanish, Brazilian Portuguese and German as the strings
`validation.required`, `validation.email`, `validation.tooShort`, `validation.tooLong`,
`validation.pattern`, `validation.rangeUnderflow` and `validation.rangeOverflow`. A field's
`errorMessage` always wins over the default; a `validate` result or a server error is shown exactly
as returned; and a problem with no sentence of its own keeps the browser's message. The limits in
the sentences are read from the field's `minLength`, `maxLength`, `min` and `max`; when a limit
cannot be read, the browser's message is shown instead.

**Failed submit.** React Aria stops the submit, shows every error and focuses the first invalid
field. This includes a required Select, a checkbox group, and the phone layout of the ComboBox,
where focus goes to its trigger. A `FormMessage` at the top can list every error as a link.

**Summary of errors: `useErrorSummary`.** `useErrorSummary(formRef)` returns `{ errors }` for `FormMessage`: each error is the
message a field shows, with the id of its control, so the message links to it. Pass it the ref of the `Form`.
The list is empty until a submit fails, so nothing is listed while someone is typing. After that it follows
the form: a field's entry goes when the field stops reporting its error (React Aria clears it when the
person leaves the field or submits), and a submit that goes through empties it. It then lists what the form shows next: a server's `validationErrors` arrive after the submit, and the list reads again when they render, so they are listed too, and follow the form as they are fixed. Each entry is a `FormFieldError`, `{ fieldId, message }`. It reads each error through
the `data-dc-field-error` attribute that every field renders on its error, and finds the control through
`aria-describedby`. Checkbox, Radio and Switch put an id on their input (yours if you pass `id`, otherwise a
generated one) so they can be linked too; a CheckboxGroup or RadioGroup links to the group, and the link
focuses its first control.

```tsx
const form = useRef<HTMLFormElement>(null);
const { errors } = useErrorSummary(form);
<Form ref={form}>
  {errors.length > 0 ? <FormMessage tone="danger" title="Fix these" errors={errors} /> : null}
  ...
</Form>
```

**Pending.** `isPending` sets `aria-busy` on the form and `data-pending`, turns every
`type="submit"` Button inside it pending, and ignores a submit that arrives while pending, whether
it came from the button or from Enter in a field. A Button that says `isPending` itself keeps its
own value.

**Locking.** With `lockWhilePending`, the form's fields become read-only while it is pending: they
keep focus and a screen reader's place, and refuse edits. TextField, SearchField, NumberField,
ComboBox, Checkbox, CheckboxGroup, RadioGroup and Switch lock this way. Select has no read-only
state in React Aria, so it is disabled instead; if it had focus, focus moves to the form's pending
submit button. A field's own `isReadOnly` or `isDisabled` still applies. Buttons are never locked,
so Cancel or Stop can back out of a request that hangs; only the submit is pending.

**Label placement.** Side labels use a two-column grid at `min-width: 960px`. Narrower than that,
labels are above whatever the setting says. The breakpoint is fixed in the stylesheet, because CSS
variables cannot be used in media queries.

## Forced colours

Form adds no forced-colours rules of its own. Its fields, buttons and messages carry their own, described on their pages, and a pending form looks the same as any other while its fields lock.

## Departures

- `Form` does not collect errors itself: `FormMessage` takes the list it is given, and `useErrorSummary` builds it from the form.
- The default is React Aria's own `"native"` behaviour rather than `"aria"`: with `"aria"`,
  built-in constraints are never checked and custom rules show while typing, which breaks the
  "no error while typing a first value" rule.
- `lockWhilePending` is new; the form stays editable unless it is set. It locks fields through a
  form-level context rather than a disabled `fieldset`, which would also disable Cancel.
