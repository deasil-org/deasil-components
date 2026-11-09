# Sparkline

A small line showing the shape of a series. Import it from `deasil-components/charts`.

```tsx
import { Sparkline } from "deasil-components/charts";

<Sparkline points={[3, 5, 4, 8]} aria-label="Visitors rose from 3 to 8 over 4 days" />
```

## Anatomy

```
svg.dc-sparkline            role="img" with an aria-label, otherwise aria-hidden
  path.dc-sparkline-line    omitted for a single point
  circle.dc-sparkline-dot   the latest value
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `points` | `number[]` | | Oldest first. Nothing is drawn when empty. |
| `series` | `number` | `0` | Which series colour to draw in; see `seriesColour`. |
| `aria-label` | `string` | | Summarises the trend. Without it the sparkline is decoration. |
| `className` | `string` | | Added after the component's own class. |

## Variants

The line always starts at zero, so a flat run of zeros draws flat. The dot on the latest value means
the sparkline does not rest on colour alone. Standalone, give it an `aria-label`; inside a `StatTile`
it is decoration, because the tile's text carries the value. In forced-colours mode the line and dot
draw in `CanvasText`.

## Departures

- It draws its own path instead of using a charting library.
- It is decorative only when no label is given, rather than always hidden.
- A dot marks the latest value, and the colour comes from a chart token.
