# Panel

A bordered group under its own heading: a page's settings, a list, a summary. It sits between a
`Section`, which is a band across the page, and the content it holds. The heading is over a hairline
inset from the panel's sides, with what acts on the whole panel at the head's end.

```tsx
import { Panel } from "deasil-components";

<Panel heading="Members" actions={<LinkButton href="/members/new">Invite</LinkButton>}>
  …
</Panel>

<Panel heading="Your tokens" surface="raised">
  <Table caption="Tokens, newest first" captionHidden … />
</Panel>
```

## Anatomy

```
section.dc-panel                     data-surface, data-tone, aria-labelledby the heading
  .dc-panel-head
    h2…h6.dc-panel-title             inside .dc-panel-heading with a description
    p.dc-panel-description           optional, under the heading
    .dc-panel-actions                optional
  .dc-panel-body                     data-flush
    children
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `heading` | `ReactNode` | | Required. Names the panel, and names it as a region. |
| `headingLevel` | `1` to `6` | `2` | The heading's level in the document outline. Its look does not change. |
| `description` | `ReactNode` | | A line under the heading, in the head, such as what the panel's figures count. Not part of the panel's name. |
| `actions` | `ReactNode` | | What acts on the whole panel, at the head's end. |
| `surface` | `"plain" \| "raised"` | `"plain"` | `raised` puts the panel, and what it holds, on the raised surface. |
| `tone` | `"neutral" \| "danger"` | `"neutral"` | `danger` is for what cannot be undone. |
| `flush` | `boolean` | `false` | Leaves out the body's padding, for content that draws its own edges. |
| `aria-labelledby` | `string` | | Names the panel by another element. A given one wins over the heading. |

Other `section` attributes pass through.

## Variants

The panel is bordered by a hairline in `--dc-color-border` with `--dc-radius-panel`, on the surface,
and draws no shadow, so a page of panels keeps one level. The heading is in the heading font at the
body size, semibold and in sentence case, over a hairline inset by `--dc-space-5` from the panel's
sides. The body is padded to the same inset, so a table's first column lines up with the heading,
unless `flush`. On a narrow screen the actions wrap under the heading; with a description, they stay
beside the heading on a phone and the description runs under both.

`surface="raised"` sets `--dc-color-surface` to the raised surface on the panel itself, so the panel and
anything inside that paints the surface, such as a table's fixed first column, share one colour.

The panel does not clip what it holds, so a focus ring at its edge is not cut off.

`tone="danger"` borders the panel and writes the heading in `--dc-color-danger`, which keeps 4.5:1 on
the raised surface in every theme. Colour never says it alone: the heading must, such as "Delete the
account". In forced colours the border and heading take the system's colours, and the heading's words
carry the meaning.

**Naming.** A panel is a region named by its heading. A `Table` inside it is a region too, named by its
caption, so give the caption words of its own ("Tokens, newest first" in a panel called "Your
tokens"): two regions with one name are hard to tell apart in a list of landmarks.

## Departures

This is new. Products drew their own panels until now.
