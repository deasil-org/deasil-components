# AlertDialog

A question that needs an answer before the person goes on, built on the same layer as `Modal` with
`role="alertdialog"`. It cannot be dismissed by a press outside. Escape cancels.

```tsx
import { AlertDialog } from "deasil-components";

<AlertDialog
  title="Delete my-site?"
  trigger={<Button tone="danger">Delete</Button>}
  confirmLabel="Delete site"
  confirmText="my-site"
  onConfirm={() => remove()}
>
  Every page view recorded for this site is removed. This cannot be undone.
</AlertDialog>
```

## Anatomy

```
.dc-overlay.dc-modal-overlay > .dc-modal[data-size="sm"]
  section.dc-dialog                     role=alertdialog, named by the title, described by the message
    h2.dc-dialog-title
    .dc-dialog-message
    .dc-dialog-confirm-field            only with confirmText: a text field, its hint as the description
    .dc-dialog-actions
      Cancel                            outlined, neutral
      Confirm                           solid, tone
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. |
| `children` | node | | Required. What will happen and what it costs. |
| `confirmLabel` | `string` | | Required. The action itself, such as "Delete site". |
| `cancelLabel` | `string` | "Cancel" in the active language | |
| `tone` | `ButtonTone` | `"danger"` | The confirm button's tone. |
| `onConfirm` | `() => void` | | Required. The dialog closes after it. |
| `confirmText` | `string` | | Text to type before confirm turns on. |
| `trigger`, `isOpen`, `defaultOpen`, `onOpenChange` | | | As for `Modal`. |

## Variants

**Focus starts on Cancel**, the harmless choice, so an Enter pressed out of habit does not confirm.

**confirmText.** Confirm stays disabled until the typed value equals `confirmText` exactly. The match
is case-sensitive and does not trim: `My-Site` and `my-site ` do not match `my-site`. This is stricter
than most forms because the point is a deliberate act; a name copied with a stray space has to be
corrected. The field's visible hint, "Type my-site to confirm" in the active language, names the exact
text and is linked to the input as its description. The typed value starts empty each time the dialog
opens.

Forced colours, motion and stacking behave as for [Modal](modal.md).

## Departures

New in this library; the earlier version had no alert dialog.
