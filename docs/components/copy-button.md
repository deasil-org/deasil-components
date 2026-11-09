# CopyButton

A button that puts a piece of text on the clipboard and says so. It is built on `Button`.

```tsx
import { CopyButton } from "deasil-components";

<CopyButton value="npm install example-package" onCopied={() => track("copied")} />
```

## Anatomy

```
.dc-copy
  .dc-button.dc-copy-button      data-state="copied" | "failed" (absent while idle)
  span.dc-visually-hidden        role=status, aria-live=polite: the announcement
```

## Props

| Prop | Notes |
|---|---|
| `value` | The text to copy. |
| `label` | The idle label. Defaults to "Copy" in the active language. |
| `onCopied` | Called once the text is on the clipboard, never for a refused copy. |
| `variant`, `tone`, `size` | As on `Button`. Default `outlined`, `neutral`, `sm`. |
| `className` | Added after the component's own class. |

## Variants

The copy uses `navigator.clipboard.writeText` inside the press handler. On success the label becomes
"Copied" for two seconds and a polite live region announces it. If the promise rejects, or the browser
has no clipboard (an insecure page, a blocked permission), it claims nothing: the label becomes "Could
not copy" for two seconds, the live region says so, and `onCopied` is not called. The text it would have
copied is still on the page to select by hand. Pressing again restarts the two seconds, and the timer is
cleared when the button unmounts.

The copied state is drawn in the success tones and the failed state in the danger tones, so neither
rests on colour alone: the label changes too. In forced colours each state is a `CanvasText` border,
the failed one twice as thick. The words ship in English, French, Spanish, Portuguese and German
(`copy`, `copied`, `copyFailed`) and can be replaced through `label`.

## Departures

Compared with the earlier version: it is built on `Button` and takes its variant, tone and size rather
than a fixed quiet style; a refused copy shows an error state instead of doing nothing; the live region
says the same word as the label rather than a separate sentence; and a copy that finishes after the
button has unmounted starts no timer.
