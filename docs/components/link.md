# Link

An inline text link, built on React Aria's `Link`. For a link drawn as a button, use `LinkButton`.

```tsx
import { Link } from "deasil-components";

<p>Read the <Link href="/docs">documentation</Link>.</p>
```

## Anatomy

```
.dc-link        the anchor, with data-tone
```

React Aria's `data-hovered`, `data-pressed`, `data-focus-visible` and `data-disabled` are set on it.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tone` | `"accent" \| "neutral"` | `"accent"` | Only these two: a link in running text needs a colour that passes contrast on the page. |
| `className` | `string` | | Added after `dc-link`. |

Every other prop keeps React Aria's name: `href`, `target`, `onPress`, `isDisabled` and so on.

## Variants

| Tone | Colour |
|---|---|
| `accent` | `--dc-color-accent` on `--dc-color-surface` |
| `neutral` | `--dc-color-text` on `--dc-color-surface` |

Both are underlined at rest, so colour is never the only cue, and the underline thickens on hover.
The link takes the font of its surroundings.

## Departures

Compared with the earlier version: this component is new; links were plain anchors styled by the
page. The underline is always drawn, where the earlier text links underlined on hover only.

Compared with other systems: Joy UI and Material let a link take any colour and offer underline
modes. This one limits the tone to two, because the other tones have no asserted contrast against
the page background as text.
