# EmptyState

What stands in place of a chart or list with nothing to show: what would be here, why it is not,
and the one action that changes that.

```tsx
import { Inbox } from "lucide-react";
import { Button, EmptyState } from "deasil-components";

<EmptyState
  icon={Inbox}
  title="No events yet"
  description="Events appear here once your site sends its first one."
  action={<Button>Install the snippet</Button>}
/>
```

## Anatomy

```
.dc-empty
  .dc-empty-icon             aria-hidden; only with icon
  .dc-heading.dc-empty-title
  .dc-text.dc-empty-description
  .dc-empty-action
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `LucideIcon` | | Drawn in a soft circle. Decoration only. |
| `title` | `string` | | Required. |
| `description` | `ReactNode` | | Why there is nothing here, and what would change that. |
| `action` | `ReactNode` | | The one action, such as a `Button`. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The title's level, which belongs to the page's outline. |
| `className` | `string` | | Added after the component's own classes. |

## Variants

The empty state has one look: centred, with the icon in an accent soft circle. The title is a
heading drawn at the `lg` step, so choose its level for the outline, not for its size. The
description is capped at `--dc-layout-measure`. In forced-colours mode the circle is outlined in
`CanvasText`.

## Departures

- The icon is a `LucideIcon` component, not a node, so it is always drawn at the same size and is
  always hidden from assistive technology.
- The title is a real heading, with a level prop; the earlier one was a paragraph.
- `children` is now `description`.
- The pulsing dot for "waiting for something to arrive" is not carried over: an infinite animation
  that carries no information is better left to the product.
