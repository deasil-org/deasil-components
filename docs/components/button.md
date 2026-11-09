# Button and LinkButton

`Button` is an action. `LinkButton` looks the same but is a link, for an action that is a
navigation. Both are built on React Aria Components, so presses come from pointer, keyboard and
touch alike, and hover, press and focus-visible are data attributes rather than CSS pseudo-classes
that fire on touch.

```tsx
import { Button, LinkButton } from "deasil-components";

<Button onPress={save}>Save</Button>
<Button variant="outlined" tone="danger">Delete</Button>
<Button isPending>Saving</Button>
<LinkButton href="/pricing" variant="soft">See pricing</LinkButton>
```

## Anatomy

```
.dc-button                      the button or link
  .dc-button-label              the children
  .dc-button-spinner            only while pending, laid over the label
```

Children may include an `Icon` before or after the text; the label is a flex row with a gap, so
icon and text line up. The root carries `data-variant`, `data-tone` and `data-size`, and React
Aria's `data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled` and `data-pending`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"solid" \| "soft" \| "outlined" \| "plain"` | `"solid"` | How much weight the button has. |
| `tone` | `"accent" \| "neutral" \| "danger" \| "success" \| "warning"` | `"accent"` when solid, `"neutral"` otherwise | What the button means. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Sets the minimum height from `--dc-control-height-<size>`. |
| `isPending` | `boolean` | `false` | Shows a spinner, keeps the label for screen readers, blocks presses. |
| `loadingLabel` | `string` | "Loading" in the active language | The spinner's accessible name. |
| `isDisabled` | `boolean` | `false` | React Aria's name. |
| `className` | `string` | | Added after `dc-button`. |

Every other prop keeps React Aria's name and is passed through: `onPress`, `type`, `form`, `href`,
`target`, `aria-label` and so on. `LinkButton` takes React Aria's `Link` props.

## Variants

All four variants come in all five tones. Each pair reads only token pairs whose contrast the theme
tests assert, in light and dark:

| Variant | Text | Background | Border | Hovered or pressed |
|---|---|---|---|---|
| `solid` | `on-<tone>` | `<tone>` | none | `<tone>-hover`, text `on-<tone>` |
| `soft` | `on-<tone>-soft` | `<tone>-soft` | none | unchanged |
| `outlined` | `<tone>`, or `text` for neutral | `surface` | `<tone>`, or `border-strong` for neutral | `<tone>-soft`, text `on-<tone>-soft` |
| `plain` | `<tone>`, or `text` for neutral | none | none | `<tone>-soft`, text `on-<tone>-soft` |

(`<tone>` stands for a colour token such as `--dc-color-accent`.)

**Touch.** Sizes read `--dc-control-height-sm`, `-md` and `-lg`. The base stylesheet already grows
the first two to `--dc-touch-target` (44px) under `(pointer: coarse)`, so buttons meet the touch
size with no rule of their own.

**Pending.** The label stays in the layout at zero opacity, so the button keeps its width and its
name, and a progress indicator named "Loading" (or `loadingLabel`) is laid over it. React Aria
blocks presses and announces the change to screen readers. `LinkButton` has no pending state in
React Aria, so it is disabled while pending; it shows the same spinner.

**Motion.** The spinner stops turning under `prefers-reduced-motion: reduce`.

**Long labels.** The button wraps its text and never grows wider than its container, so long
translations do not push the page sideways at 320px.

## Departures

Compared with the earlier version:

- The four named variants became two props. Primary is `solid` with the accent tone, secondary is
  `outlined` neutral, quiet is `plain` neutral and danger is `outlined` with the danger tone.
- The default is a solid accent button; the earlier default was the secondary one.
- The new `soft` variant and the `success` and `warning` tones fill out the grid.
- A hovered neutral outlined or plain button used to turn accent; it now turns the soft colour of
  its own tone. A hovered danger button used to invert to solid red; it now takes the soft danger
  colours, which are asserted to pass contrast.
- `sm`, `md` and `lg` replace the single 40px height, and the height comes from a token.
- `isPending` and `loadingLabel` are new, as is the size-aware spinner.
- The disabled opacity, radius, focus ring and type sizes are tokens.

Compared with other systems: React Spectrum and Material also draw a spinner over a kept label,
React Spectrum and Joy UI both use `isPending` or `loading` and block presses, and Joy UI and
Radix Themes both pair a `variant` with a colour. Joy UI's vocabulary (solid, soft, outlined,
plain; sm, md, lg) is the closest match to this one. Material's text and contained buttons map to
`plain` and `solid`. Radix Themes numbers its sizes; this library names them.
