# Typography: Heading, Text, Eyebrow, Prose and Code

Five small pieces that set type from the theme's tokens: a heading, a run of text, a label above a
heading, long-form content and inline code.

```tsx
import { Code, Eyebrow, Heading, Prose, Text } from "deasil-components";

<Eyebrow>Reports</Eyebrow>
<Heading level={1}>Visitors</Heading>
<Text muted>Counted over the last 30 days.</Text>
<Text as="span" size="sm" weight="semibold">Updated today</Text>
<Prose>
  <h2>Notes</h2>
  <p>Run <Code>pnpm test</Code> before you commit.</p>
</Prose>
```

## Anatomy

```
h1 to h6.dc-heading         data-size
p | span | div.dc-text      data-size, data-muted, data-weight
p.dc-eyebrow
div.dc-prose                the content you pass in, styled by element
code.dc-code
```

## Props

`Heading`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | | Required. Decides the element, and so the document outline. |
| `size` | a type-scale step: `"sm"`, `"md"`, `"lg"`, `"xl"`, `"2xl"`, `"3xl"`, `"4xl"` or `"display"` | by level | How it looks, independent of the level. |
| `id`, `className` | `string` | | |

`Text`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `as` | `"p" \| "span" \| "div"` | `"p"` | The element. |
| `size` | a type-scale step: `"xs"`, `"sm"`, `"md"` or `"lg"` | `"md"` | The font size. |
| `muted` | `boolean` | `false` | Draws the text in the muted colour, for secondary information. |
| `weight` | `"regular" \| "medium" \| "semibold" \| "bold"` | inherited | The font weight. |
| `className` | `string` | | |

`Eyebrow`, `Prose` and `Code` take `children` and `className`.

## Variants

There are no `variant` or `tone` props on these. `size` here is a step on the type scale, which is
a different vocabulary from the `sm`, `md` and `lg` of controls; see
[props: type-scale step](../props.md#type-scale-step).

- **Heading.** Sizes read `--dc-text-<step>` and its line height. The weight is bold, the family is
  `--dc-font-heading`, and the three largest steps use `--dc-tracking-tight`. With no `size`, level 1
  is `3xl`, level 2 is `2xl`, level 3 is `xl`, level 4 is `lg`, and levels 5 and 6 are `md`.
  Choose the level for the outline of the page and the size for the look; never pick a level for its
  size.
- **Text.** Colour is `--dc-color-text`, or `--dc-color-text-muted` with `muted`. A muted run still
  has to pass contrast, which the theme tests check for both modes.
- **Eyebrow.** Extra-small, semibold, uppercase, with wide tracking, in the muted colour. It is a
  paragraph, not a heading: it does not enter the outline.
- **Prose.** Styles the elements inside it (headings, paragraphs, lists, links, tables, `pre`, `code`,
  `blockquote`, `hr`) and sets them to a readable line length, `--dc-layout-measure`. Use it for
  content that comes from Markdown or a CMS and that you cannot put classes on.
- **Code.** Inline code in `--dc-font-mono`, at 0.9em, and it breaks anywhere rather than overflow.
  For a block of code with copy, use [CodePanel](code-panel.md).

## Forced colours

In forced-colours modes the system sets the text colour, so muted text and the eyebrow draw in the
system text colour, and nothing relies on the muted colour to say something. Links inside `Prose`
keep their underline, so they are still told from the text around them.

## Departures

Compared with the earlier version:

- `Heading` and `Text` are new as components. Headings were bare elements styled by a global
  stylesheet, so a heading's size was tied to its level.
- `size` is separate from `level`, so a visually small `h2` no longer needs a class override.
- Sizes, weights, tracking and families are tokens, so a theme can set its own type scale.
- `Text` takes `muted` rather than a tone, because a colour of meaning belongs to controls and
  messages, not to running text.
