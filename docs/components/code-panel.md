# CodePanel

Code to copy, on the code surface, which is dark in every theme and mode the way a terminal is. One
block shows its name in the head; several become tabs, built on `Tabs`.

```tsx
import { CodePanel } from "deasil-components";

<CodePanel
  label="Install"
  tabs={[
    { id: "npm", label: "npm", language: "terminal", code: "npm install example-package" },
    { id: "pnpm", label: "pnpm", language: "terminal", code: "pnpm add example-package" },
  ]}
/>
```

## Anatomy

```
.dc-code-panel                       (a Tabs root when there are several blocks)
  .dc-code-surface
    .dc-code-head
      .dc-code-title                 the block's name, for a single block
      .dc-tab-list.dc-code-tab-list  the tabs, for several
      .dc-code-tools
        .dc-code-language            optional
        CopyButton                   copies the shown block
    pre.dc-code-pre                  role=region, tabindex=0, labelled "<label>: <tab name>"
      code
  .dc-code-caption                   optional, outside the surface
```

## Props

| Prop | Notes |
|---|---|
| `tabs` | The blocks: `id`, `label`, `code`, and optionally `language`, `caption` and `copyLabel`. |
| `label` | Names the panel (and the tab list), and each block as "label: tab name". |
| `onCopied` | Called with the block's `id` once its code is on the clipboard. |
| `keepAllTabs` | Keeps every tab's code in the page, hidden and inert but for the chosen tab's, so the page holds it all without script and a search of its source finds it. Off, only the chosen tab's code is drawn. |

## Variants

There is no variant, tone or size. Only the `code-*` colour tokens are used inside the surface, and
the code font. The code is shown as written: there is no syntax highlighting and no highlighting
library in the import.

The block scrolls sideways inside itself, so a long line never widens the page, and it is focusable
and labelled so a keyboard can scroll it. Its text stays selectable, which also covers a refused copy.
The caption is linked to the block with `aria-describedby`. The tab list shares the head with the copy
button, gives up room first, and scrolls sideways inside itself on a phone, with the selected tab
brought into view by `Tabs`.

In forced colours the surface and its hairline are `CanvasText` borders, the copy states are
`CanvasText` borders (see `CopyButton`), and the focus ring and the tab underline are `Highlight`.

## Departures

Compared with the earlier version: the tabs are the library's `Tabs`, restyled through the `code-*`
tokens, rather than a second tab system; the copy button is the library's `CopyButton` with its error
state; the single-block case is a plain head, with no tablist; and sizes, spacing and radii come from
tokens.
