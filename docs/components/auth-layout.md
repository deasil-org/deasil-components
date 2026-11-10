# AuthLayout

The frame of a sign-in, sign-up or other account screen: the logo, one card holding the title and
the form, an optional panel beside the card and an optional footer. There is one thing to do on
these screens, so no navigation is drawn. Import it from `deasil-components/views`.

```tsx
import { AuthLayout } from "deasil-components/views";

<AuthLayout
  logo={<a href="/">Acme</a>}
  title="Sign in"
  description="Use your account details to continue."
  aside={<p>Reports in one place.</p>}
  footer={<a href="/help">Help</a>}
>
  <form>{/* fields */}</form>
</AuthLayout>
```

## Anatomy

```
.dc-auth
  a.dc-auth-skip                first focusable element; targets the main landmark
  header.dc-auth-header         logo
  .dc-auth-body[data-aside]     two columns when there is an aside
    main.dc-auth-main           id from useId, tabIndex -1
      .dc-auth-card
        h1.dc-auth-title
        p.dc-auth-description
        (children)
    aside.dc-auth-aside         aside
  footer.dc-auth-footer         footer
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `logo` | `ReactNode` | | Required. Usually a link home. |
| `title` | `ReactNode` | | Required. The page's only `<h1>`. |
| `description` | `ReactNode` | | A sentence under the title. |
| `children` | `ReactNode` | | Required. The form, or the words that stand in for it. |
| `aside` | `ReactNode` | | A panel beside the card; below it on a phone. |
| `footer` | `ReactNode` | | At the bottom of the page. |

The skip link says "Skip to content" in the active language (`skipToContent`).

## Variants

There are none. The layout changes at 960px: two columns from 960px up when there is an `aside`, one column
under that, with the panel below the form (spacing is tighter again at 600px and narrower). The breakpoint is fixed in CSS because
variables cannot be used in media queries, and CSS alone decides it, so the server's markup is already
right on a phone.

In forced-colours mode the card and the panel, which are otherwise drawn with a background and a
shadow, get a `CanvasText` border.

## Landmarks

There is a single `<main>`. The `aside` is a sibling of `<main>`, not inside it, so it is a
top-level complementary landmark and comes after the form in reading order. The logo sits in a
`<header>` and the footer in a `<footer>`.

## Departures

Compared with the earlier version, which was written for one product:

- The header's theme and language controls, the "other way in" link and the two document links are gone; the caller passes a `logo` and a `footer`.
- The reassurance panel and its claims are an `aside` slot. The library carries no claims of its own.
- The card is a library panel using `--dc-color-surface-raised`, a border and `--dc-shadow-raised`.
- The skip link moves focus to the main landmark, rather than only scrolling to an anchor.
