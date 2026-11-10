# Icon

Draws an icon from `lucide-react` at a control size, in the text colour. Import it from
`deasil-components/icons`.

```tsx
import { Mail } from "lucide-react";
import { Icon } from "deasil-components/icons";

<Icon icon={Mail} />
<Icon icon={Mail} size="lg" label="New mail" />
```

The same entry point re-exports the `LucideIcon` type, so a prop that takes an icon can be typed
without importing `lucide-react` a second time.

## Anatomy

```
svg.dc-icon        data-size, aria-hidden unless it has a label
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `LucideIcon` | | Required. An icon component from `lucide-react`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 16, 20 or 24 CSS px. |
| `label` | `string` | | Names the icon for assistive technology. |
| `className` | `string` | | Added after `dc-icon`. |

## Variants

The three sizes are the control sizes of [props](../props.md#size): `sm` is 16px, `md` is 20px and
`lg` is 24px, with a stroke of 1.75. The colour is `currentColor`, so an icon takes the colour of
the text beside it, including when its control is hovered or disabled.

**Decorative or named.** With no `label` the icon is hidden from assistive technology
(`aria-hidden`), which is right when words sit beside it. With a `label` it becomes an image with
that name. An icon that is the only content of a control needs a `label`, or the control needs an
`aria-label`. Components that take an icon (`MenuItem`, `Select` options and others) draw it with
this component, so they follow the same rule.

## Forced colours

An icon is drawn in `currentColor`, so it follows the system text colour, and a highlighted or
disabled control carries its icon with it.

## Departures

Compared with the earlier version: the icons were inline SVG written in each file. They are now
`lucide-react` components, drawn at one of three sizes through one component, and the stroke width
is fixed so every icon in a product matches.
