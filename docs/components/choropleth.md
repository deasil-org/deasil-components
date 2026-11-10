# Choropleth

A map of regions shaded in up to five bands by value, with a legend, a tooltip and a table of every
value. Import it from `deasil-components/charts`.

The library carries no geography. You pass the shapes as GeoJSON and a value for each region's id.

```tsx
import { Choropleth } from "deasil-components/charts";

<Choropleth
  title="Sales by country"
  geography={countries /* a GeoJSON FeatureCollection; properties hold each id and name */}
  values={{ CA: 1200, FR: 340, DE: 95 }}
  href={(id) => `/sales?country=${id}`}
  formatValue={(value) => `${value.toLocaleString("en")} orders`}
/>
```

## Anatomy

```
ChartFrame
  div.dc-map-plot
    svg.dc-map-svg            role="img", tabindex 0; labelled with a one-sentence summary
      path.dc-map-shape       one per feature: .dc-map-band-1 to 5, or .dc-map-shape-none
    div.dc-chart-tooltip      role="status": the active region's name, value and share
  ul.dc-map-legend            the bands, then "No data"
  p.dc-map-note               how many regions with data could not be drawn
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. |
| `geography` | `GeoFeatureCollection` | | Required. Any GeoJSON FeatureCollection. The library defines minimal `GeoFeatureCollection` and `GeoFeature` types, exported from `deasil-components/charts`, so no GeoJSON types package is needed. |
| `values` | `Record<string, number>` | | Required. Keyed by region id. A value that is zero, negative or not finite is not shaded. |
| `idProperty` | `string` | `"id"` | The feature property that holds the id; falls back to the feature's own `id`. |
| `nameProperty` | `string` | `"name"` | The feature property that holds the name; falls back to the id. Names always come from your geography. |
| `projection` | `"naturalEarth"`, `"albersUsa"` or `"conformalConic"` | `"naturalEarth"` | The world; the United States with Alaska and Hawaii as insets; or one country, turned to its own central meridian. |
| `href` | `(id) => string` | | Makes each region's name in the table a link. |
| `onSelect` | `(id) => void` | | Called on a click or tap on a shaded shape, and on Enter for the active region. Without it the shapes are not clickable: the pointer cursor and the Enter key are for it alone. |
| `formatValue` | `(value: number) => string` | the number for the locale | Writes a value with its unit. |
| `status` | `FrameStatus` | `"ready"` | See ChartFrame. |
| `empty`, `onRetry`, `message`, `headingLevel`, `className` | | | Passed to ChartFrame. |

## Variants

- **Bands.** Up to five, computed from the values so a small range and a large one both use the
  whole ramp (`--dc-color-map-1` to `-5`). Up to five distinct values get a band each; beyond that,
  the quantiles. Bounds are whole numbers, so bands suit counts. Regions without a value use
  `--dc-color-map-none`.
- **Keyboard.** The map is one stop. The arrow keys, Home and End move between the shaded regions,
  highest first, Escape clears, and Enter calls `onSelect`. The active region is outlined with
  `--dc-color-map-outline` and named in a status line. A key is taken only when it acts: Escape when
  a region is active (so a second Escape reaches an enclosing dialog, which closes as usual), Enter
  when a region is active and `onSelect` is given.
- **Table.** Behind the Table switch: region, value and share for every value, including regions too
  small to draw or absent from the geography. With `href`, each name is a link.

## Narrow screens

The drawing is a viewBox scaled to its box, so it fits any width, down to 320px, and the page never
scrolls sideways.

## Touch

Small shapes cannot be 44px. On a coarse pointer the table is the path to every region: each link
there is at least `--dc-touch-target` tall and wide. The map itself answers a tap with the tooltip.
A tapped region stays active until the next tap on another shaded region, or until focus leaves the
map; lifting the finger does not clear it, as
moving a mouse off a shape does.

## Forced colours

Every fill becomes the same colour, so each shape gets a `CanvasText` outline, and the active shape
takes a wider `Highlight` outline. The legend's shades are lost, so the table is the way to read
values in forced colours: it carries every value as text.

## Departures

- The shapes come in as props. Loading shape files, a data-source credit and page navigation
  belong to the page around the map; use `status` for loading and `onSelect` or `href` to navigate.
- Values are generic, not visitors, so no product words appear. The sentences come from the
  library's five languages; region names come from your geography.
- The projection is chosen with a prop rather than from a view, and drawing uses d3-geo directly.
