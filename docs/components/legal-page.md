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
| `updated` | `Date \| string` | | A calendar date: a `Date` or a `"YYYY-MM-DD"` string. It is read from its UTC fields and written for the active language, so the server and the browser agree and nobody sees the day before. Build a `Date` with `Date.UTC(...)` or `new Date("YYYY-MM-DD")`, not as local midnight. |
| `children` | `ReactNode` | | Required. Each direct `<h2>` child joins "On this page". |
| `otherDocuments` | `{ href: string; label: string }[]` | | Links beside the text. |

"Updated {date}", "On this page" and "Other documents" come from `useStrings` (`updatedOn`,
`onThisPage`, `otherDocuments`).

`withSections(children)` is also exported. It returns the body with an `id` on every `<h2>`, and the
list of `{ id, title }`. An `<h2>` keeps its own `id`; with none it gets one made from its words
with accents dropped. A heading with no letters or digits to make an id from is named `section-N` by its place, and a repeated
id gets `-2`, `-3` and so on. Only direct children are found, and those inside a fragment; an `<h2>` wrapped in another element or
component is not listed. Because the list is built while rendering, it
is in the server's HTML.

Heading ids come from the document, so two copies of the same document on one page would share ids.

## Variants

There are none. From 960px up the text and the side lists sit in two columns, and the lists stay in view
as the page scrolls, and scroll on their own when they are longer than the window. Under 960px there is one column:
"On this page" comes before the text and "Other documents" after it, ordered with CSS, so the server's markup is already right
on a phone. The reading order for assistive technology is the source order: text, then the lists.

Links in both lists are the library's `Link`, underlined at rest. Under `(pointer: coarse)` each link is at least
`--dc-touch-target` tall. The reading width is `--dc-layout-measure`.

## Landmarks

`LegalPage` is not a page landmark: it renders inside the page's `<main>`. Each list is a
`<nav>` named by its heading. A list with nothing to show is not drawn.

## Departures

Compared with the earlier version, which was written for one product:

- The document list, titles, paths and the wording are the caller's: `otherDocuments` replaces a fixed set of four.
- The notice about translations and the site's header and footer are gone.
- There is no collapsed list on a phone and no marking of the section being read; one list serves every width.
- `updated` takes a `Date` or a `"YYYY-MM-DD"` string, and is written from its UTC fields.
