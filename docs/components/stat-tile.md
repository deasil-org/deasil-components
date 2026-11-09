# StatTile

One headline figure with its change. Import it from `deasil-components/charts`.

```tsx
import { Sparkline, StatTile } from "deasil-components/charts";

<StatTile
  label="Visitors"
  value={12345}
  delta={0.12}
  deltaLabel="vs previous 30 days"
  sparkline={<Sparkline points={[3, 5, 4, 8]} />}
/>
```

## Anatomy

```
.dc-stat-tile
  .dc-text.dc-stat-tile-label
  p.dc-stat-tile-value
  .dc-stat-tile-delta       data-direction="up" | "down" | "flat"; only with delta
    .dc-badge               arrow icon and the signed percentage
    .dc-text                deltaLabel
  .dc-stat-tile-sparkline   aria-hidden; only with sparkline
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. |
| `value` | `number \| string` | | A number is written for the active language; text is shown as it is. |
| `compact` | `boolean` | `false` | Writes a number short, such as 1.2M, in the active language. |
| `delta` | `number` | | The change as a fraction: `0.12` is up 12%. |
| `deltaLabel` | `string` | | What the change is against. |
| `lowerIsBetter` | `boolean` | `false` | Draws a fall as the good direction. |
| `sparkline` | `ReactNode` | | A `Sparkline`, hidden from assistive technology. |
| `className` | `string` | | Added after the component's own classes. |

## Variants

The direction reads without colour: an arrow icon and the sign in the text ("+12%", "−8%"). The
badge is green only for the good direction and neutral otherwise, so a fall is never drawn as an
error. In forced-colours mode the tile and badge are outlined in `CanvasText`.

## Departures

- It is a self-contained card, not a group of `dt` and `dd` that needs a `dl`.
- The change is one fraction and a label, rather than a previous value and a period.
- The words for a screen reader are the signed percentage and the label, not a separate sentence.
- Dashes for a missing value, percentage points and a custom formatter are left to the product:
  pass the text as `value`.
