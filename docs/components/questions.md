# Questions

A list of questions, each a button that opens its answer, with the same questions available as schema.org
data. It is built on `Disclosure` and `DisclosureGroup`. Import it from `deasil-components/views`.

```tsx
import { Questions, questionsData } from "deasil-components/views";

const items = [
  { id: "what", question: "What does it do?", answer: <p>It counts events.</p> },
  { id: "cost", question: "What does it cost?", answer: "The starter plan is free." },
];

<Questions title="Questions" description="Short answers." items={items} />
<script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", ...questionsData(items) })}</script>
```

## Anatomy

```
section.dc-questions             a labelled region, only with a title
  .dc-questions-head
    p.dc-eyebrow
    h2.dc-questions-title
    p.dc-questions-description
  .dc-disclosure-group
    .dc-disclosure               one per item
      h3 > button                the question
      panel                      the answer
```

Without a `title` there is no heading, no region and no head: the group sits in a plain `div`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `{ id: string; question: string; answer: ReactNode }[]` | | Required. `id` is the `id` of the element around the question, so `/page#id` reaches it and opens it. Keep it stable and unique on the page; two Questions on one page need different ids. |
| `title` | `ReactNode` | | Titles the section and makes it a region. |
| `eyebrow` | `ReactNode` | | Above the title. Needs `title`: without one it is not drawn. |
| `description` | `ReactNode` | | Under the title. Needs `title`: without one it is not drawn. |
| `headingLevel` | `2 \| 3 \| 4 \| 5` | `2` | The title's level. The questions sit one level below it, so the most is 5 (questions at 6). Without a title it is the level the title would have had. |
| `allowsMultipleExpanded` | `boolean` | `true` | Set to `false` to close the others when one opens. |

### questionsData(items)

Returns `{ "@type": "FAQPage", mainEntity: [{ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }] }`.
The answer's text is read from the node: each paragraph, heading or block is a paragraph of the text, joined
by a blank line; a list's items run on as one sentence; text and links between blocks stay together. Wrap it
with `"@context": "https://schema.org"` and embed it as JSON-LD.

## Variants

There are none. The chevron turns to show the state, so it never rests on colour. Under
`(pointer: coarse)` each question is at least `--dc-touch-target` tall (from `Disclosure`). Answers and the
description break long words.

## Departures

Compared with the earlier version, which was written for one product:

- Questions are buttons in headings on the library's `Disclosure`, in place of native `<details>`, so the
  answer's markup is the caller's rather than a small text format of paragraphs, lists and links.
- The fixed heading, eyebrow and background band are gone: the title, eyebrow and description are props.
- Several answers can be open together by default, as before, and a link to a question's `id` still opens it.

## Links to a question

Each question sits in an element with its `id`, with `scroll-margin-block-start`, so `/page#cost` scrolls to it.
After the page has mounted, and again when the hash changes, the question whose `id` matches opens. The
server's markup is the same for every address. A hash that names no question is ignored.
