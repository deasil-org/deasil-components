# FeatureGrid

A list of features or short points, each a card with an optional icon, a title and a sentence. Import it
from `deasil-components/views`.

```tsx
import { Target } from "lucide-react";
import { FeatureGrid } from "deasil-components/views";

<FeatureGrid
  columns={3}
  items={[
    { icon: Target, title: "Goals", description: "Say what matters.", href: "/goals" },
    { title: "Reports", description: "A summary each week." },
  ]}
/>
```

## Anatomy

```
ul.dc-feature-grid               data-columns="1" | "2" | "3"
  li.dc-feature
    span.dc-feature-icon         only with icon; aria-hidden
    h3.dc-feature-title          holds a Link when the item has an href
    p.dc-feature-description
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `{ icon?: LucideIcon; title: ReactNode; description: ReactNode; href?: string }[]` | | Required. |
| `columns` | `1 \| 2 \| 3` | `3` | The columns when there is room. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of each title, for a grid under a level-two section title. |

## Variants

`columns` sets how many columns show when there is room. CSS decides, so the server's markup is already
right on a phone:

- 600px and narrower: one column.
- From 601px: two columns, for `columns` of 2 or 3.
- From 960px: three columns, for `columns` of 3.

An item with `href` makes its title the library's `Link`, underlined at rest. Under `(pointer: coarse)`
the link is at least `--dc-touch-target` tall. Icons come from `lucide-react` and are decorative: they
are hidden from assistive technology, so the title must say everything.

In forced colours the card keeps its edge in `CanvasText` and the icon tile gets a border, since the
shadow and tint disappear. Titles and descriptions break long words.

## Departures

Compared with the earlier version, which was written for one product:

- The icon set is `lucide-react` and chosen by the caller; the product's own glyphs are gone.
- The tile is a list, so a screen reader announces how many features there are.
- The columns are CSS, not a JavaScript check of the width.
