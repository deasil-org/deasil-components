# Container

Centres its content at the page width, with a side gutter.

```tsx
import { Container } from "deasil-components";

<Container>…</Container>
```

## Anatomy

```
.dc-container                        one div, max-inline-size --dc-layout-page
```

## Props

Every `div` attribute passes through. `className` is added after the component's own class.

## Variants

There is no variant, tone or size. The width is `--dc-layout-page`. The side gutter is
`max(var(--dc-space-5), env(safe-area-inset-left))` on the left and the same with `-right` on the
right, so it never drops under 24px on a wide screen and clears a notch or rounded corner. At 600px and
narrower it is `max(var(--dc-space-4), env(safe-area-inset-*))`: at least 16px, and the page never
scrolls sideways because of it. The container is `box-sizing: border-box`.

## Departures

Compared with the earlier version: the gutter takes the device's safe-area insets into account, and
the width and gutters come from tokens.
