# AppShell

The frame of a signed-in app: a navigation sidebar beside the content on a wide screen, and on a
phone a bar with a menu button that opens the same navigation in a drawer from the start edge. Import
it from `deasil-components/views`.

```tsx
import { LayoutDashboard, Settings } from "lucide-react";
import { AppShell, PageHeader } from "deasil-components/views";

<AppShell
  logo={<a href="/">Acme</a>}
  navLabel="Main"
  nav={[
    { id: "overview", label: "Overview", href: "/overview", icon: LayoutDashboard, current: true },
    { id: "settings", label: "Settings", href: "/settings", icon: Settings },
  ]}
  sidebarFooter={<a href="/help">Help</a>}
>
  <PageHeader title="Overview" />
</AppShell>
```

## Anatomy

```
.dc-shell
  a.dc-shell-skip                    first focusable element; targets the main landmark
  .dc-shell-sidebar                  wide: sticky beside the content; hidden when narrow
    header.dc-shell-logo
    nav.dc-shell-nav                 aria-label from navLabel
      ul.dc-shell-list > li > a.dc-shell-link   aria-current="page" on the current one
        ul.dc-shell-list[data-nested]           children
    .dc-shell-footer                 sidebarFooter
  header.dc-shell-topbar             narrow: shown instead of the sidebar
    .dc-shell-logo
    button.dc-shell-menu             opens the Drawer (placement start)
  .dc-shell-body
    .dc-shell-header                 header, sticky
    main.dc-shell-main               id from useId, tabIndex -1
      .dc-shell-banner               banner
      (children)
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `logo` | `ReactNode` | | Required. Usually a link home. |
| `navLabel` | `string` | | Required. Names the navigation landmark; the library has no wording of its own for it. |
| `nav` | `AppShellNavItem[]` | | Required. `{ id, label, href, icon?, current?, children? }`. |
| `header` | `ReactNode` | | A bar above the content that stays in view. |
| `sidebarFooter` | `ReactNode` | | At the bottom of the sidebar and of the drawer. |
| `banner` | `ReactNode` | | Notices at the top of the main landmark. |
| `children` | `ReactNode` | | Required. |

The skip link says "Skip to content" and the menu button "Menu", in the active language (`skipToContent`
and `menu`). Icons are `lucide-react` components, drawn `aria-hidden`; the label is the link's name.

## Variants

There are none. The layout changes at 600px: wide above, narrow at 600px and below. The breakpoint is
fixed in CSS because variables cannot be used in media queries.

Choosing a link in the drawer closes it. Sticky layers sit at `z-index: 10`, far below the overlay
layer. Under `(pointer: coarse)` links and the menu button are at least `--dc-touch-target`. In
forced-colours mode the current item uses `Highlight` and `HighlightText` instead of a background, and a hovered link has a `CanvasText` outline.

## Server rendering and landmarks

Both layouts are always rendered and CSS shows one: at 600px and narrower the sidebar is
`display: none` and the phone bar is shown, above it the reverse. A server-rendered phone therefore
shows the bar, not a stacked sidebar, before any script runs. A hidden layout is out of the
accessibility tree, so only one navigation and one banner exist at a time. The drawer's content is
drawn only while it is open. `useIsNarrow` only closes the drawer when the screen goes wide, so it
never reopens by itself.

`logo` is rendered twice, once in each layout, with one copy always hidden, so it must not carry an
`id`. The logo area is a `<header>` (a banner landmark) in both layouts. `navLabel` is required
because the navigation's name is product wording, which the library cannot supply. The `header` slot
is a plain `div`: pass content, not a `<header>`. A `<header>` there is a second banner landmark beside
the logo area's, and a screen reader lists both. On a phone the `header` sticks just below the bar, using `--dc-shell-topbar-size`.

## Departures

Compared with the earlier version, which was written for one product:

- The sidebar's contents are `nav`, `logo` and `sidebarFooter`, not an account's projects and pages.
- The phone bar's drawer is the shared `Drawer` with `narrowPlacement="start"`, so it slides from the side.
- The skip link moves focus to the main landmark, rather than only scrolling to an anchor.
- Nothing is drawn for banners or notices; the caller passes them in.
