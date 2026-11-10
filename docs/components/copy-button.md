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
  span.dc-visually-hidden        role=status, aria-live=polite: announces "Copied"
  span.dc-visually-hidden        role=alert: announces "Could not copy" at once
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
"Copied" for two seconds and a polite status region announces it. If the promise rejects, or the browser
has no clipboard (an insecure page, a blocked permission), it claims nothing: the label becomes "Could
not copy" for about five seconds, an alert region says so at once, and `onCopied` is not called. The
failure stays longer than the success because it is something to read and act on. Success and failure
use two separate regions, each always in the page, rather than one region that changes its role, so a
screen reader hears each change reliably. The text it would have copied is still on the page to select by
hand. Pressing again restarts the timer, and it is cleared when the button unmounts. Enter and Space press
it, as on any button.

The copied state is drawn in the success tones and the failed state in the danger tones, so neither
rests on colour alone: the label changes too. In forced colours each state is a `CanvasText` border,
the failed one twice as thick. The words ship in English, French, Spanish, Portuguese and German
(`copy`, `copied`, `copyFailed`) and can be replaced through `label`.

## Departures

Compared with the earlier version: it is built on `Button` and takes its variant, tone and size rather
than a fixed quiet style; a refused copy shows an error state instead of doing nothing; the live region
says the same word as the label rather than a separate sentence; and a copy that finishes after the
button has unmounted starts no timer.
