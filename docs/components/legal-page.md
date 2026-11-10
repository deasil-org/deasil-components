# LegalPage

A long document in a readable column: the title, the day it was updated, the text, and beside it
an "On this page" list and links to other documents. Import it from `deasil-components/views`.

```tsx
import { LegalPage } from "deasil-components/views";

<main>
  <LegalPage
    title="Terms of use"
    updated={new Date("2026-03-05")}
    otherDocuments={[{ href: "/privacy", label: "Privacy notice" }]}
  >
    <h2 id="scope">Scope</h2>
    <p>The text of the document.</p>
  </LegalPage>
</main>
```

The page carries no text of its own. The document, its headings and its wording are the caller's.

## Anatomy

```
.dc-legal
  article.dc-legal-article
    header.dc-legal-head
      h1.dc-legal-title
      p                          "Updated {date}"
    .dc-legal-body               Prose, max-inline-size --dc-layout-measure
  .dc-legal-aside                sticky when wide
    nav.dc-legal-toc             labelled "On this page"; one link per h2
    nav.dc-legal-others          labelled "Other documents"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` | | Required. The page's only `<h1>`. |
| `updated` | `Date` | | Written for the active language and always in UTC, so the server and the browser agree. |
| `children` | `ReactNode` | | Required. Each `<h2>` joins "On this page". |
| `otherDocuments` | `{ href: string; label: string }[]` | | Links beside the text. |

"Updated {date}", "On this page" and "Other documents" come from `useStrings` (`updatedOn`,
`onThisPage`, `otherDocuments`).

`withSections(children)` is also exported. It returns the body with an `id` on every `<h2>`, and the
list of `{ id, title }`. An `<h2>` keeps its own `id`; with none it gets one made from its words
with accents dropped. Children inside a fragment count. Because the list is built while rendering, it
is in the server's HTML.

Heading ids come from the document, so two copies of the same document on one page would share ids.

## Variants

There are none. Above 600px the text and the side lists sit in two columns, and the lists stay in view
as the page scrolls. At 600px and narrower there is one column and the lists fall below the text. This
is CSS, so the server's markup is already right on a phone.

Links in both lists are underlined at rest. Under `(pointer: coarse)` each link is at least
`--dc-touch-target` tall. The reading width is `--dc-layout-measure`.

## Landmarks

`LegalPage` is not a page landmark: it renders inside the page's `<main>`. Each list is a
`<nav>` named by its heading. A list with nothing to show is not drawn.

## Departures

Compared with the earlier version, which was written for one product:

- The document list, titles, paths and the wording are the caller's: `otherDocuments` replaces a fixed set of four.
- The notice about translations and the site's header and footer are gone.
- There is no collapsed list on a phone and no marking of the section being read; one list serves every width.
- `updated` is a `Date`, not a string.
