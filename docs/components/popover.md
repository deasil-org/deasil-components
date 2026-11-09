# Popover

A panel of rich content beside its trigger, built on React Aria's `DialogTrigger` and `Popover`. It is
not modal: the page stays usable and is not hidden from assistive technology. It is a named dialog,
Escape closes it and focus returns to the trigger. For a list of actions use `Menu`; for a short hint
use `Tooltip`.

```tsx
import { Popover } from "deasil-components";

<Popover label="Share options" trigger={<Button>Share</Button>}>
  <p>Anyone with the link can view this report.</p>
</Popover>
```

## Anatomy

```
.dc-popover.dc-popover-rich             positioned by React Aria
  section.dc-dialog                     role=dialog, named by label
    (children)
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. Names the popover. |
| `trigger` | `ReactElement` | | Required. |
| `children` | node or `({ close }) => node` | | Required. |
| `placement`, `offset` | React Aria's | `"bottom"`, `8` | |
| `isOpen`, `defaultOpen`, `onOpenChange` | | | |
| `className` | `string` | | Added after `dc-popover dc-popover-rich`. |

## Variants

None. The surface is the one shared with `Select` and `Menu`, with padding and a maximum width of
360px (never wider than the screen less a gutter). In forced-colours mode the border is `CanvasText`.
On a phone it stays a popover, placed to fit the screen.

## Departures

The earlier version had popover styling for lists only. This adds a popover for arbitrary content,
named by `label`.
