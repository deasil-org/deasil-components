# Modal

A dialog over a dimmed page, built on React Aria's `ModalOverlay`, `Modal` and `Dialog`. The page
behind it is inert and hidden from assistive technology while it is open. Escape or a press outside
closes it, and focus returns to the button that opened it.

```tsx
import { Button } from "react-aria-components";
import { Modal } from "deasil-components";

<Modal title="Edit profile" size="md" trigger={<Button>Edit</Button>}>
  {({ close }) => (
    <>
      <TextField label="Display name" />
      <Button onPress={close}>Save</Button>
    </>
  )}
</Modal>
```

Without a `trigger`, control it with `isOpen` and `onOpenChange`.

## Anatomy

```
.dc-overlay.dc-modal-overlay            the dimmed layer, data-size
  .dc-modal                             the panel, data-size
    section.dc-dialog                   role=dialog, named by the title
      .dc-dialog-header
        h2.dc-dialog-title
        button.dc-dialog-close          always present, labelled "Close" in the active language
      (children)
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. Names the dialog and is its heading. |
| `hideTitle` | `boolean` | `false` | Names the dialog for assistive technology without drawing the heading. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | The widest it grows: 480, 640 or 880px. |
| `trigger` | `ReactElement` | | The button that opens it. |
| `isOpen`, `defaultOpen`, `onOpenChange` | | | Control the open state. |
| `isDismissable` | `boolean` | `true` | Whether a press outside closes it. |
| `children` | node or `({ close }) => node` | | Required. |
| `className` | `string` | | Added after `dc-dialog`. |

## Variants

`size` is exposed as `data-size`. At 600px and narrower the modal fills the width and grows up to
`100dvh` less the top and bottom safe areas, with square corners; `size` no longer limits it.

The panel scrolls inside itself with `overscroll-behavior: contain`, so reaching its end does not
scroll the page. Entry fades and rises with `--dc-motion-normal`; under `prefers-reduced-motion:
reduce` nothing moves. In forced-colours mode the panel has a `CanvasText` border, because shadows
are dropped; the dimmed layer may disappear.

**Stacking.** Every overlay that covers the page carries the class `dc-overlay`, which puts it on one
shared layer (`shared/overlay-layer.css`). React Aria portals each overlay to the end of the page, so
the one opened last is later in the document and above the others. A Select or ComboBox sheet opened
inside a Modal therefore sits above it, and returns focus to its own trigger when it closes, leaving
the Modal open.

## Departures

Compared with the earlier version:

- It is a `Modal` with sizes and a close button that is always present; the earlier `Dialog` also drew
  the drawer and side sheet, which are now `Drawer`.
- `Dialog` is now the content part, reusable inside other overlays.
- Narrow screens get a full-width panel that respects safe areas.
- The stacking value is one shared layer, not a number on each overlay.
- Scroll is contained, entry is explicitly still under reduced motion, and the edge survives forced
  colours.
