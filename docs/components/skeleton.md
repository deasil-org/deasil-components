# Skeleton

Grey shapes where content is about to be, so the layout does not jump when it lands.

```tsx
import { Skeleton } from "deasil-components";

<section aria-busy={isLoading} aria-label="Pages">
  {isLoading ? <Skeleton lines={4} /> : <PagesTable />}
</section>
```

## Anatomy

```
.dc-skeleton                       aria-hidden
  .dc-skeleton-bar                 data-shape="title" | "block" | "line"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `lines` | `number` | `3` | The first bar is the title, the second the block, the rest lines. |
| `height` | `string` | `"56px"` | The block's height, as a CSS length. |
| `className` | `string` | | Added after the skeleton's own classes. |

## Variants

The skeleton has one look. It is hidden from assistive technology and says nothing itself.

**Mark the loading region busy yourself.** Put `aria-busy="true"` on the region the skeleton stands
in for, name that region, and say what is loading in words where people will meet it. The skeleton
does not announce "Loading".

- **Reduced motion.** The shimmer is removed under `prefers-reduced-motion: reduce`, and the shapes
  stay still.
- **Forced colours.** Backgrounds are dropped, so each shape is outlined in `GrayText`.

## Departures

- The earlier skeleton was a `role="status"` with a visually hidden "Loading". It is now hidden
  entirely, because a status that appears with every skeleton reads out repeatedly on a page with
  several; the region's `aria-busy` is the product's to set.
- It takes `className`. It still takes `lines` and `height`.
