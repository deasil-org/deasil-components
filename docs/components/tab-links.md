# TabLinks

The tab underline for views that are pages of their own, such as Top pages and Entry pages. Each
tab is a real link, so it works before scripts load and can be shared, and the current one is marked
`aria-current="page"`. It is a navigation, not an ARIA tablist: Tab moves between the links and
Enter follows one, as for `SegmentedLinks`, which is the pill-shaped equivalent.

```tsx
import { TabLinks } from "deasil-components";

<TabLinks
  label="Pages"
  items={[
    { href: "/top", label: "Top pages", current: true },
    { href: "/entry", label: "Entry pages", current: false },
  ]}
/>
```

## Anatomy

```
nav.dc-tab-links                     named by label
  ul.dc-tab-list
    li > a.dc-tab                    aria-current="page" on the current one
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the navigation. |
| `items` | `{ href: string; label: ReactNode; current: boolean }[]` | required | |
| `className` | `string` | | Added after `dc-tab-links`. |

## Variants

The look is shared with `Tabs`: the current link is in the text colour, semibold, with a 2px accent
border under it. On a screen 600px wide or narrower the links stay on one line and the list scrolls
sideways inside itself; after mounting, the current link is scrolled to the middle of the list.
Under a coarse pointer each link reaches `--dc-touch-target`. In forced colours the current link's
label and underline are `Highlight`.

## Departures

Compared with the earlier version: the links are React Aria links, the navigation takes a
`className`, and the scrolling helper no longer looks at boxes around the navigation: the list is
the box that scrolls, so nothing else on the page can be moved.

Use links when each view has its own URL. Use `Tabs` when the views share one page and one URL.
