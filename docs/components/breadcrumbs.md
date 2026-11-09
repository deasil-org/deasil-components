# Breadcrumbs

Where a page sits: links up the way, then the page itself. Built on React Aria's `Breadcrumbs`, in
a `nav` named in the active language.

```tsx
import { Breadcrumbs } from "deasil-components";

<Breadcrumbs
  items={[
    { label: "Projects", href: "/projects" },
    { label: "Marketing site", href: "/projects/site" },
    { label: "Funnels" },
  ]}
/>
```

## Anatomy

```
nav.dc-breadcrumbs                   named by the `breadcrumb` string, or by label
  ol.dc-breadcrumbs-list
    li.dc-breadcrumb
      a.dc-breadcrumb-link           an earlier item with an href
      .dc-breadcrumb-separator       a chevron, aria-hidden
    li.dc-breadcrumb
      span.dc-breadcrumb-current     the last item, aria-current="page"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `{ label: string; href?: string }[]` | required | From the top down; the current page last. |
| `label` | `string` | the library's word | Names the navigation. |
| `className` | `string` | | Added after `dc-breadcrumbs`. |

## Variants

The last item is the current page: it is marked `aria-current="page"` and is never a link, even when
it has an `href`. An earlier item with no `href` is plain text. The separators are decorative, and in
right-to-left text they are mirrored so they point along the reading direction.

A long trail wraps onto more lines, so on a phone nothing scrolls sideways; long words break rather
than push the page wider. Links reach `--dc-touch-target` under a coarse pointer. In forced colours
the focus ring is `Highlight`.

## Departures

Compared with the earlier version: the navigation's name comes from the library's strings, with a
`label` prop to override it, the separator is the shared `Icon`, and the touch target is explicit.
A long trail is not collapsed into a menu, because every ancestor stays one tap away and wrapping
keeps the whole path visible.
