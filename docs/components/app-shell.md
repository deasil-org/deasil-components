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
  .dc-shell-sidebar                  wide: sticky beside the content
    .dc-shell-logo
    nav.dc-shell-nav                 aria-label from navLabel
      ul.dc-shell-list > li > a.dc-shell-link   aria-current="page" on the current one
        ul.dc-shell-list[data-nested]           children
    .dc-shell-footer                 sidebarFooter
  header.dc-shell-topbar             narrow: replaces the sidebar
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
forced-colours mode the current item uses `Highlight` and `HighlightText` instead of a background.

## Server rendering

On the server and while hydrating the screen counts as wide, so the sidebar is what is rendered; the
phone bar and drawer replace it once mounted. Until then, CSS at 600px and narrower stacks the sidebar
above the content rather than beside it.

## Departures

Compared with the earlier version, which was written for one product:

- The sidebar's contents are `nav`, `logo` and `sidebarFooter`, not an account's projects and pages.
- The phone bar's drawer is the shared `Drawer` with `narrowPlacement="start"`, so it slides from the side.
- The skip link moves focus to the main landmark, rather than only scrolling to an anchor.
- Nothing is drawn for banners or notices; the caller passes them in.
