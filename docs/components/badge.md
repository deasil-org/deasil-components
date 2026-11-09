# Badge

A short label beside a name: a kind, a plan, a count. It is plain text. It has no role, takes no
focus and does nothing when pressed.

```tsx
import { Badge } from "deasil-components";

<Badge tone="success">Active</Badge>
<Badge tone="danger" variant="solid">Over the plan</Badge>
```

## Anatomy

```
.dc-badge    a span; data-variant, data-tone
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"solid" \| "soft"` | `"soft"` | `soft` is the tone's tint; `solid` is its full colour. |
| `tone` | `"accent" \| "neutral" \| "danger" \| "success" \| "warning"` | `"neutral"` | |
| `children` | `ReactNode` | | The label. |
| `className` | `string` | | Added after the badge's own classes. |

## Variants

Solid draws `on-<tone>` text on the `<tone>` colour. Soft draws `on-<tone>-soft` text on
`<tone>-soft`. Both pairs are held to 4.5:1 by the theme tests.

**The label must carry the meaning.** Colour alone is not enough for people who cannot tell the
tones apart, so write "Over the plan", not "Plan" in red. In forced-colours mode every badge is
outlined in `CanvasText`, and the tone disappears altogether.

## Departures

- Tone `up` is now `success`. The earlier badge had no `down`, so nothing maps to `danger` by
  rename; `danger` stays `danger`.
- The earlier `accent` badge is `variant="soft" tone="accent"`. Its `neutral` badge, an outline on
  no fill, is now the soft neutral tint, and its `up` and `danger` badges, coloured text in a
  coloured outline, are now soft or solid, so each pairing is a token pair the theme tests hold.
- There is no outlined variant.
- `warning` is new.
