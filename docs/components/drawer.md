# Drawer

A panel that slides in from the side, for navigation or a form that keeps the page in view. It is a
modal: the page behind is inert, Escape or a press outside closes it, and focus returns to the
trigger.

```tsx
import { Drawer } from "deasil-components";

<Drawer title="Filters" placement="start" trigger={<Button>Filters</Button>}>
  <Select label="Country" items={countries} />
</Drawer>
```

## Anatomy

```
.dc-overlay.dc-drawer-overlay           the dimmed layer, data-placement
  .dc-drawer                            the panel, data-placement
    section.dc-dialog                   role=dialog, named by the title
      .dc-dialog-header (title, close button)
      (children)
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. |
| `hideTitle` | `boolean` | `false` | |
| `placement` | `"start" \| "end" \| "bottom"` | `"end"` | |
| `narrowPlacement` | `"start" \| "end" \| "bottom"` | `"bottom"` | The placement at 600px and narrower. |
| `trigger`, `isOpen`, `defaultOpen`, `onOpenChange`, `isDismissable` | | | As for `Modal`. |
| `children` | node or `({ close }) => node` | | Required. |

## Variants

`placement` is exposed as `data-placement`. `start` and `end` are logical sides, so they flip in
right-to-left languages, and the slide-in is mirrored with `:dir(rtl)`. At 600px and narrower the drawer takes
`narrowPlacement`, which is `bottom` unless set. The server and the first render use `placement`, and
`narrowPlacement` applies after mount, so the drawer never differs between server and browser; a navigation drawer keeps sliding in from the side with
`narrowPlacement="start"`. As `bottom` it is
rounded at the top like a sheet and at most 85dvh tall.

It slides in with `--dc-motion-normal`; under `prefers-reduced-motion: reduce` it does not move. The
panel scrolls inside itself with `overscroll-behavior: contain` and pads for the safe areas. In
forced-colours mode it has a `CanvasText` border.

## Departures

Compared with the earlier version, which drew drawers and sheets with a `variant` on its dialog:

- It is its own component, with `start`, `end` and `bottom` placements instead of left and right.
- It always has a close button and becomes a bottom panel on a phone.
- Sides are logical, so it works in right-to-left.
