# ErrorPage

What a failed request shows: the status, a title, a message and one way out. Import it from
`deasil-components/views`.

```tsx
import { ErrorPage } from "deasil-components/views";

<main>
  <ErrorPage
    status={404}
    title="Page not found"
    message="The address may have changed, or the page may have been removed."
    action={<a href="/">Back to the start</a>}
  />
</main>
```

## Anatomy

```
.dc-error-page
  p.dc-error-status      the number
  h1.dc-error-title
  p.dc-error-message     Text, muted
  .dc-error-action       action
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `number` | | Required. Shown as written, large, above the title. |
| `title` | `ReactNode` | | Required. The page's only `<h1>`. |
| `message` | `ReactNode` | | Required. What happened and what to do next. |
| `action` | `ReactNode` | | A link or button. Left out when absent. |

## Variants

There are none. At 600px and narrower the number and the title step down the type scale. Long words
in the title and message break (`overflow-wrap: anywhere`), so a long German word never scrolls the page
sideways at 320px.

## Landmarks

`ErrorPage` is not a landmark. It renders inside whatever page it is given, which supplies the
`<main>`, so it can sit inside an `AppShell` without a second one. Do not put it inside an `AuthLayout`: both draw an
`<h1>`, and a page has one. On an account screen, use `AuthLayout` with its own `title` and put the message in its children.

## Departures

Compared with the earlier version, which was written for one product:

- The words for 404, 403 and other errors are not chosen by status. The caller passes `title`, `message` and `action`, in the language it wants.
- The page does not draw the site's header and footer, set its own title or mark itself as not to be indexed; the surrounding page does.
- The decorative circles and divider are gone.
