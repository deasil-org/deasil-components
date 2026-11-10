# Dialog

The content part of a modal, drawer or popover: a titled region that React Aria labels, focuses and
closes. `Modal`, `Drawer`, `AlertDialog` and `Popover` use it; use it directly to put a dialog inside
an overlay of your own.

```tsx
import { Dialog } from "deasil-components";

<Dialog title="Rename" showClose>
  {({ close }) => <Button onPress={close}>Done</Button>}
</Dialog>
```

## Anatomy

```
section.dc-dialog                       role=dialog (or alertdialog), named by the title or aria-label
  .dc-dialog-header
    h2.dc-dialog-title                  not drawn with hideTitle
    button.dc-dialog-close              with showClose
  (children)
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. Names the dialog. |
| `hideTitle` | `boolean` | `false` | Keeps the name, drops the heading. |
| `showClose` | `boolean` | `false` | Draws a close button, labelled in the active language. |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | |
| `aria-describedby` | `string` | | The id of the element describing it. |
| `children` | node or `({ close }) => node` | | Required. |

## Variants

None. It has no look of its own beyond the heading and the close button; the overlay around it gives
the surface.

**It takes no name from outside.** A dialog opened from inside another overlay, such as a sheet that
names its own dialog, would inherit that overlay's label. `Dialog` clears the inherited name for
itself and everything inside, and keeps only the id its trigger gave it. A raw React Aria `Dialog`
placed below a labelled sheet does not, so give it an `aria-label` of its own.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: a Dialog is the content of a Modal, Drawer or AlertDialog. Those draw the `CanvasText` border, so the dialog's own content needs nothing.

## Departures

Compared with the earlier version: the title, close button and name handling live here rather than
in each overlay, and the inherited label is cleared.
