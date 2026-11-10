# FormMessage

A summary for the whole form: what went wrong, or that it worked. It is a live region, so a screen
reader announces it when it appears.

```tsx
<FormMessage
  tone="danger"
  title="Two fields need attention"
  errors={[
    { fieldId: "name", message: "Fill in your name" },
    { fieldId: "email", message: "Enter an email address like name@example.com" },
  ]}
/>
<FormMessage tone="success" title="Your changes were saved." />
```

## Anatomy

```
div.dc-form-message                data-tone, role, aria-live
  p.dc-form-message-title
  ul.dc-form-message-list          only with errors
    li > a.dc-form-message-link    one per error
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tone` | `"danger" \| "success"` | | Required. |
| `title` | `string` | | Required. |
| `errors` | `{ fieldId: string; message: string }[]` | | Each is a link that moves focus to the field with that `id`. |
| `className` | `string` | | Added after `dc-form-message`. |

## Variants

| Tone | Role | Announced |
|---|---|---|
| `danger` | `alert` | `aria-live="assertive"`: at once, interrupting. |
| `success` | `status` | `aria-live="polite"`: when the reader is idle. |

Each link takes its field's `id`, the same `id` given to the field. For a group, focus goes to its
first control. For the ComboBox on a phone, the `id` is carried by its trigger, so the link reaches
the control a person would use. A link whose id is not on the page does nothing.

A live region announces changes to its content. To be sure of an announcement in every screen
reader, keep the component mounted and change its title and errors, rather than adding it with its
text already in place.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: a danger message has a heavy double `CanvasText` border and a success message a thin solid one, so the two are told apart by the line rather than the colour, and the title and text say which it is. The links to fields are `LinkText`, and a focused link has a `Highlight` outline.

## Departures

This component is new. It does not collect the errors itself: the product passes the list, so it
can order and word them as it likes.
