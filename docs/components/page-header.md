# PageHeader

The top of a page: where you are, what it is and the controls that act on all of it. Import it from
`deasil-components/views`.

```tsx
import { Breadcrumbs } from "deasil-components";
import { PageHeader } from "deasil-components/views";

<PageHeader
  breadcrumbs={<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reports" }]} />}
  eyebrow="Overview"
  title="Reports"
  description="How the week compares with the one before it."
  actions={<Button>Export</Button>}
/>
```

## Anatomy

```
header.dc-page-header
  .dc-page-header-main
    (breadcrumbs)
    .dc-eyebrow
    h1.dc-heading.dc-page-header-title
    .dc-text.dc-page-header-description
  .dc-page-header-actions
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `ReactNode` | | Required. The page's level-one heading. |
| `eyebrow` | `ReactNode` | | A small label above the title. |
| `description` | `ReactNode` | | Held to `--dc-layout-measure`. |
| `breadcrumbs` | `ReactNode` | | Normally a `Breadcrumbs`. |
| `actions` | `ReactNode` | | At the end of the row. |

## Variants

There are none. At 600px and narrower the actions take the full width and wrap below the title; a long
title breaks rather than pushing the page sideways.

## Departures

Compared with the earlier version, which was a project's header:

- It knows nothing of projects, health or ranges. A range picker or filter chips go in `actions` or
  below the header.
- The title is any node, and the breadcrumbs slot takes any node rather than building the trail.
