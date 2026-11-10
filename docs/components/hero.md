# Hero

The opening of a page: a title, a short description, the next steps and a picture. Import it from
`deasil-components/views`.

```tsx
import { Hero } from "deasil-components/views";

<main>
  <Hero
    eyebrow="New this season"
    title="Reports your whole team reads"
    description="Bring the numbers into one place, and share them with a link."
    actions={<LinkButton href="/start">Get started</LinkButton>}
    media={<img src="/report.png" alt="A report with three charts" />}
  />
</main>
```

## Anatomy

```
.dc-hero                         data-media="true" | "false"
  .dc-hero-text
    p.dc-eyebrow                 eyebrow
    h1.dc-hero-title
    p.dc-hero-description
    .dc-hero-actions
  .dc-hero-media                 only with media
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `eyebrow` | `ReactNode` | | A small label above the title. |
| `title` | `ReactNode` | | Required. The page's `<h1>`: use one Hero per page. |
| `description` | `ReactNode` | | Under the title, at `--dc-layout-measure` at most. |
| `actions` | `ReactNode` | | Buttons or links, in a row that wraps. |
| `media` | `ReactNode` | | A picture. Images, video and SVG inside it never grow wider than their column. |

## Variants

There are none. With `media`, the text and the picture share two equal columns. At 600px and narrower
there is one column with the picture below the text, and the title steps down from `4xl` to `3xl`. This
is CSS, so the server's markup is already right on a phone. Title and description break long words, so
nothing pushes the page sideways at 320px, in German included.

Hero is not a landmark: it renders inside the page's `<main>`. Give the picture an `alt`, or an empty
one when it only decorates.

## Departures

Compared with the earlier version, which was written for one product:

- The words, the buttons and the picture are all the caller's; the section carries no text of its own.
- There is no band or background around it: put it in a `Section` if the page wants one.
