# Section

A full-width band of a page with vertical rhythm, holding its content in a `Container`, with an
optional heading.

```tsx
import { Section } from "deasil-components";

<Section heading="Plans" headingLevel={2} surface="raised">
  …
</Section>
```

## Anatomy

```
section.dc-section                   data-surface, aria-labelledby the heading
  .dc-container
    h2…h6.dc-heading.dc-section-heading   optional
    children
```

## Props

| Prop | Notes |
|---|---|
| `surface` | `plain` (default) sits on the surface; `raised` is the raised surface between hairlines. |
| `heading` | Optional title, drawn with `Heading`. It names the section as a region. |
| `headingLevel` | 1 to 6. Defaults to 2. |
| `headingSize` | A type-scale step, independent of the level. |
| `aria-labelledby`, `aria-label` | Name a section that has no visible heading. A given `aria-labelledby` wins. |

Other `section` attributes pass through.

## Variants

`surface` is `data-surface`. The vertical padding is `--dc-space-8`, or `--dc-space-7` at 600px and
narrower. The raised surface has a hairline above and below, so it stays a band in forced colours, which
drop the background.

## Departures

Compared with the earlier version: it takes an optional heading whose level is a prop and names the
section from it; and its padding, hairlines and colours come from tokens. Its `Container` is documented
in `container.md`.
