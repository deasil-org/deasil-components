# Tooltip

A short note shown when its control has keyboard focus or the pointer rests on it, built on React
Aria's `TooltipTrigger` and `Tooltip`. It is linked to the control as its description and read after
its name. Escape hides it.

```tsx
import { Tooltip } from "deasil-components";

<Tooltip content="Save the draft">
  <Button>Save</Button>
</Tooltip>
```

**A tooltip never holds the only copy of information.** The control it describes needs its own
accessible name (an icon-only button still needs an `aria-label`), and anything a person must read to
use the page belongs on the page. Touch screens, and many assistive technologies, will not show it.

## Anatomy

```
.dc-tooltip                             role=tooltip, positioned by React Aria
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `content` | `ReactNode` | | Required. Plain text. |
| `children` | `ReactElement` | | Required. A focusable control with its own name. |
| `placement`, `offset` | React Aria's | `"top"`, `6` | |
| `delay` | `number` | React Aria's | Milliseconds before it shows on hover. |
| `closeDelay` | `number` | React Aria's | |
| `isDisabled` | `boolean` | `false` | |

## Variants

None. On touch screens a plain tap shows nothing: this keeps React Aria's behaviour, where a long
press can show it. The surface has a border, so it is visible without its shadow; in forced-colours
mode the border is `CanvasText`. It is at most 280px wide and wraps.

## Departures

Compared with the earlier version: `delay` follows React Aria's default instead of a fixed 400ms, and
the surface has its own look with a border, radius and shadow from the tokens rather than sharing the
list popover's rules.
