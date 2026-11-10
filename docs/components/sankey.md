# Sankey

A flow of steps in columns, with bands as wide as the value that moved between them. Import it from
`deasil-components/charts`.

```tsx
import { Sankey } from "deasil-components/charts";

<Sankey
  title="Paths through the site"
  nodeHref={(column, step) => `/paths?column=${column}&step=${encodeURIComponent(step)}`}
  formatValue={(value) => `${value.toLocaleString("en")} visits`}
  explain={(node) => (node.kind === "other" ? "The steps past the six most common here." : undefined)}
  flow={{
    total: 1000,
    columns: [
      { index: 1, total: 1000, steps: [{ step: "/", value: 1000 }], other: 0, ended: 180 },
      { index: 2, total: 820, steps: [{ step: "/pricing", value: 700, chosen: true }], other: 120, ended: 0 },
    ],
    moves: [
      { from: { column: 1, step: "/" }, to: { column: 2, step: "/pricing" }, value: 700 },
      { from: { column: 1, step: "/" }, to: { column: 2, step: null }, value: 120 },
    ],
  }}
/>
```

## Anatomy

```
ChartFrame
  div.dc-flow-scroll          role="region", tabindex 0, labelled "<title>, diagram"
    div.dc-flow[data-view]
      svg                     role="group"; keeps a 640px minimum width
        path.dc-flow-band     one per move, as wide as its value
        a.dc-flow-link        a step with nodeHref: aria-label, <title>, optional <desc>
          rect.dc-flow-bar / .dc-flow-card, text.dc-flow-name, text.dc-flow-share
        g[role="img"]         other and drop-off, which are never links
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. |
| `flow` | `{ total; columns; moves }` | | Required. A column has `index`, `total` (can be `null` when it is not known; a step's share of its previous step is then left out), `steps` (`step`, `value`, `chosen?`), `other` and `ended`. A move runs between `{ column, step }` ends; `step: null` is a column's bundle of others. |
| `direction` | `"forward"` or `"backward"` | `"forward"` | Backward reads the flow from where it ended, and names the bundle "No earlier step". |
| `view` | `"bars"` or `"cards"` | `"bars"` | Slim bars with a label beside each, or whole cards. |
| `nodeHref` | `(column, step) => string` | | Makes each step a link. Without it, steps are named but not links. |
| `explain` | `(node) => string` or nothing | | What a bundle holds, which its name does not say. Read out as the node's description. |
| `formatValue` | `(value: number) => string` | the number for the locale | Writes a value with its unit. |
| `status` | `FrameStatus` | `"ready"` | See ChartFrame. |
| `empty`, `onRetry`, `message`, `headingLevel`, `className` | | | Passed to ChartFrame. |

## Variants

- **Bars and cards** come from one layout (`layoutFlow`): steps are as tall as their values on one
  scale for every column, each is given at least its label's room, and a crowded column makes the
  chart taller rather than overlapping labels.
- **Other** is hatched and **drop-off** is neutral; neither is a link. Drop-off is the value that
  ended at the column before.
- **Chosen path.** Steps with `chosen` and their bands stay solid while the rest fades; pointing at
  or focusing a step previews its path.
- **Keyboard.** Arrow keys move between the steps that are links: up and down in a column, left and
  right to the nearest step of the next column.
- **Table.** Behind the Table switch: column, step, value and share for every node. With `nodeHref`, each step is a link in its step cell, underlined at rest; links exist in the table as well as the drawing.

## Narrow screens

The drawing keeps a 640px minimum width and scrolls sideways inside its own box, which is a labelled
region the keyboard can reach. The page never scrolls sideways.

The links in the drawing are dense: a step is only as tall as its value, and neighbours sit a few pixels apart. On a coarse pointer the drawing is therefore drawn at 1:1 (976px wide, scrolling in its region), but the table is the touch and keyboard path to every step link: there each link is at least `--dc-touch-target` tall.

## Forced colours

Bands, bars and cards get a `CanvasText` edge and fill; the chosen step and the focused step use
`Highlight`. Focus is told from choice: a focused card or label takes a wider edge (5) than a chosen one (3), and a focused chosen card is also dashed. Other keeps its hatch, drawn with `CanvasText` lines. Names and shares stay `CanvasText`. Step names that are links are underlined at rest.

## Departures

- Values are generic (`value`, not visits), so there are no product words. The three bundle names
  and the sentences come from the library's five languages; what a bundle holds comes from `explain`.
- A step that is a link is optional.
- No step headers or add and remove controls: those belong to the page around it.
- On a phone it scrolls sideways instead of being replaced by lists.
