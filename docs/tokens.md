# Design tokens

Every visual value in the library is a CSS custom property starting with `--dc-`. Components read
tokens and never hold a colour or size of their own; a theme sets every token. Colours appear only
in theme files.

## Light and dark

A theme sets every token for light mode. For dark mode it sets every colour token, plus the two
shadows (`--dc-shadow-raised` and `--dc-shadow-overlay`). Those are the only tokens set in both
blocks. The code tokens are set in the dark block too, with the same values as in light, and every
other token is set once and is the same in both modes.

## Surfaces

Backgrounds that content sits on.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-surface` | Page background | Page, Card, Table, Input |
| `--dc-color-surface-raised` | Background of panels and cards that sit above the page | Card, Popover, Menu |
| `--dc-color-surface-sidebar` | Background of the side navigation | Sidebar, Drawer |
| `--dc-color-surface-overlay` | Background of dialogs, sheets and other layers above the page | Dialog, Drawer, Sheet, Tooltip |

## Text

Colours for body copy.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-text` | Default text and icon colour | All components |
| `--dc-color-text-muted` | Secondary text such as hints, captions and placeholders | Text, Field, Input, Table |

## Borders and focus

Lines and the keyboard focus ring.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-border` | Default border and divider | Card, Input, Table, Separator |
| `--dc-color-border-strong` | Border that must stand out, such as an input edge | Input, Select, Checkbox, Radio |
| `--dc-color-focus` | Colour of the keyboard focus ring | All interactive components |

## Accent tone

The product's main colour, used for the primary action.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-accent` | Fill of accent solid controls, and accent text and icons on a plain surface | Button, Badge, Link, Alert, Meter |
| `--dc-color-accent-hover` | Fill of an accent solid control while hovered or pressed | Button, ToggleButton |
| `--dc-color-on-accent` | Text and icons on top of the accent fill | Button, Badge |
| `--dc-color-accent-soft` | Quiet background for accent soft controls and messages | Button, Badge, Alert, Tag |
| `--dc-color-on-accent-soft` | Text and icons on top of the accent soft background | Button, Badge, Alert, Tag |

## Neutral tone

Greys for actions that should not draw attention.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-neutral` | Fill of neutral solid controls, and neutral text and icons on a plain surface | Button, Badge, Link, Alert, Meter |
| `--dc-color-neutral-hover` | Fill of a neutral solid control while hovered or pressed | Button, ToggleButton |
| `--dc-color-on-neutral` | Text and icons on top of the neutral fill | Button, Badge |
| `--dc-color-neutral-soft` | Quiet background for neutral soft controls and messages | Button, Badge, Alert, Tag |
| `--dc-color-on-neutral-soft` | Text and icons on top of the neutral soft background | Button, Badge, Alert, Tag |

## Danger tone

Destructive actions and errors.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-danger` | Fill of danger solid controls, and danger text and icons on a plain surface | Button, Badge, Link, Alert, Meter |
| `--dc-color-danger-hover` | Fill of a danger solid control while hovered or pressed | Button, ToggleButton |
| `--dc-color-on-danger` | Text and icons on top of the danger fill | Button, Badge |
| `--dc-color-danger-soft` | Quiet background for danger soft controls and messages | Button, Badge, Alert, Tag |
| `--dc-color-on-danger-soft` | Text and icons on top of the danger soft background | Button, Badge, Alert, Tag |

## Success tone

Confirmation and positive change.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-success` | Fill of success solid controls, and success text and icons on a plain surface | Button, Badge, Link, Alert, Meter |
| `--dc-color-success-hover` | Fill of a success solid control while hovered or pressed | Button, ToggleButton |
| `--dc-color-on-success` | Text and icons on top of the success fill | Button, Badge |
| `--dc-color-success-soft` | Quiet background for success soft controls and messages | Button, Badge, Alert, Tag |
| `--dc-color-on-success-soft` | Text and icons on top of the success soft background | Button, Badge, Alert, Tag |

## Warning tone

Cautions that need attention but are not errors.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-warning` | Fill of warning solid controls, and warning text and icons on a plain surface | Button, Badge, Link, Alert, Meter |
| `--dc-color-warning-hover` | Fill of a warning solid control while hovered or pressed | Button, ToggleButton |
| `--dc-color-on-warning` | Text and icons on top of the warning fill | Button, Badge |
| `--dc-color-warning-soft` | Quiet background for warning soft controls and messages | Button, Badge, Alert, Tag |
| `--dc-color-on-warning-soft` | Text and icons on top of the warning soft background | Button, Badge, Alert, Tag |

## Logo and overlays

The product mark, and the layer behind overlays.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-brand` | Background of the product logo mark | Logo |
| `--dc-color-on-brand` | Colour of the glyph drawn on the logo mark | Logo |
| `--dc-color-backdrop` | Translucent layer behind dialogs and sheets; the only colour with an alpha | Dialog, Drawer, Sheet |

## Code

Code blocks. The same in light and dark.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-code-surface` | Background of a code block | CodeBlock |
| `--dc-color-code-text` | Default code text | CodeBlock |
| `--dc-color-code-keyword` | Keywords in highlighted code | CodeBlock |
| `--dc-color-code-string` | Strings in highlighted code | CodeBlock |
| `--dc-color-code-comment` | Comments in highlighted code | CodeBlock |
| `--dc-color-code-function` | Function names in highlighted code | CodeBlock |
| `--dc-color-code-control-surface` | Background of controls placed on a code block, such as the copy button | CodeBlock |
| `--dc-color-code-control-border` | Border of controls placed on a code block | CodeBlock |

## Charts

Series colours for charts.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-chart-1` | Chart series 1 | Charts |
| `--dc-color-chart-2` | Chart series 2 | Charts |
| `--dc-color-chart-3` | Chart series 3 | Charts |
| `--dc-color-chart-4` | Chart series 4 | Charts |
| `--dc-color-chart-5` | Chart series 5 | Charts |
| `--dc-color-chart-other` | Chart series that groups the remainder | Charts |

## Maps

Fills for maps that shade regions by value.

| Token | Job | Read by |
|---|---|---|
| `--dc-color-map-1` | Map shade, step 1 | Maps |
| `--dc-color-map-2` | Map shade, step 2 | Maps |
| `--dc-color-map-3` | Map shade, step 3 | Maps |
| `--dc-color-map-4` | Map shade, step 4 | Maps |
| `--dc-color-map-5` | Map shade, step 5 | Maps |
| `--dc-color-map-none` | Map region with no data | Maps |
| `--dc-color-map-outline` | Outline between map regions | Maps |

## Font families

Typefaces.

| Token | Job | Read by |
|---|---|---|
| `--dc-font-body` | Body text and controls | All components |
| `--dc-font-heading` | Headings | Heading, Card, Dialog |
| `--dc-font-mono` | Code and numbers that must align | CodeBlock, Table |

## Font weights

Weights used by the type scale.

| Token | Job | Read by |
|---|---|---|
| `--dc-font-weight-regular` | Body text | Text, Input |
| `--dc-font-weight-medium` | Controls and labels | Button, Label, Tab |
| `--dc-font-weight-semibold` | Emphasis and small headings | Heading, Table |
| `--dc-font-weight-bold` | Strongest emphasis and large headings | Heading, Badge |

## Type scale

Nine sizes. Each size has a matching line height.

| Token | Job | Read by |
|---|---|---|
| `--dc-text-xs` | Font size for captions and badges | Text, Heading, Button |
| `--dc-text-xs-line-height` | Line height that goes with the xs size | Text, Heading, Button |
| `--dc-text-sm` | Font size for dense text, labels and small controls | Text, Heading, Button |
| `--dc-text-sm-line-height` | Line height that goes with the sm size | Text, Heading, Button |
| `--dc-text-md` | Font size for body text | Text, Heading, Button |
| `--dc-text-md-line-height` | Line height that goes with the md size | Text, Heading, Button |
| `--dc-text-lg` | Font size for large body text and lead paragraphs | Text, Heading, Button |
| `--dc-text-lg-line-height` | Line height that goes with the lg size | Text, Heading, Button |
| `--dc-text-xl` | Font size for small headings | Text, Heading, Button |
| `--dc-text-xl-line-height` | Line height that goes with the xl size | Text, Heading, Button |
| `--dc-text-2xl` | Font size for section headings | Text, Heading, Button |
| `--dc-text-2xl-line-height` | Line height that goes with the 2xl size | Text, Heading, Button |
| `--dc-text-3xl` | Font size for page headings | Text, Heading, Button |
| `--dc-text-3xl-line-height` | Line height that goes with the 3xl size | Text, Heading, Button |
| `--dc-text-4xl` | Font size for large page headings | Text, Heading, Button |
| `--dc-text-4xl-line-height` | Line height that goes with the 4xl size | Text, Heading, Button |
| `--dc-text-display` | Font size for hero and display headings | Text, Heading, Button |
| `--dc-text-display-line-height` | Line height that goes with the display size | Text, Heading, Button |

## Tracking

Letter spacing.

| Token | Job | Read by |
|---|---|---|
| `--dc-tracking-tight` | Letter spacing for large headings | Heading |
| `--dc-tracking-wide` | Letter spacing for small capitals and labels | Badge, Label |

## Spacing

One scale for every gap, padding and margin.

| Token | Job | Read by |
|---|---|---|
| `--dc-space-1` | Spacing step 1 of 9 | All components |
| `--dc-space-2` | Spacing step 2 of 9 | All components |
| `--dc-space-3` | Spacing step 3 of 9 | All components |
| `--dc-space-4` | Spacing step 4 of 9 | All components |
| `--dc-space-5` | Spacing step 5 of 9 | All components |
| `--dc-space-6` | Spacing step 6 of 9 | All components |
| `--dc-space-7` | Spacing step 7 of 9 | All components |
| `--dc-space-8` | Spacing step 8 of 9 | All components |
| `--dc-space-9` | Spacing step 9 of 9 | All components |

## Radii

Corner rounding.

| Token | Job | Read by |
|---|---|---|
| `--dc-radius-small` | Small elements such as tags and checkboxes | Tag, Badge, Checkbox |
| `--dc-radius-control` | Buttons and inputs | Button, Input, Select |
| `--dc-radius-panel` | Cards, dialogs and other panels | Card, Dialog, Popover |
| `--dc-radius-pill` | Fully rounded shapes | Badge, Switch, Meter |

## Shadows

Depth. These two tokens change between light and dark.

| Token | Job | Read by |
|---|---|---|
| `--dc-shadow-raised` | Shadow of raised panels | Card, Menu |
| `--dc-shadow-overlay` | Shadow of layers above the page | Dialog, Popover, Sheet |

## Control heights

Heights of buttons and inputs, by size.

| Token | Job | Read by |
|---|---|---|
| `--dc-control-height-sm` | Height of a small control | Button, Input, Select |
| `--dc-control-height-md` | Height of a medium control | Button, Input, Select |
| `--dc-control-height-lg` | Height of a large control | Button, Input, Select |

## Strokes and targets

Line widths and touch size.

| Token | Job | Read by |
|---|---|---|
| `--dc-border-width` | Width of borders and dividers | All components |
| `--dc-focus-ring-width` | Thickness of the keyboard focus ring | All interactive components |
| `--dc-focus-ring-offset` | Gap between a control and its focus ring | All interactive components |
| `--dc-touch-target` | Minimum touch target size on touch screens | All interactive components |

## Opacity

Fading.

| Token | Job | Read by |
|---|---|---|
| `--dc-opacity-disabled` | Opacity of a disabled control | All interactive components |

## Motion

Durations and easing for transitions.

| Token | Job | Read by |
|---|---|---|
| `--dc-motion-fast` | Duration of small state changes such as hover | Button, Switch, Tab |
| `--dc-motion-normal` | Duration of larger changes such as opening a panel | Dialog, Drawer, Popover |
| `--dc-motion-easing` | Easing curve for every transition | All components |

## Layout

Widths of the page frame.

| Token | Job | Read by |
|---|---|---|
| `--dc-layout-page` | Maximum width of page content | Page |
| `--dc-layout-measure` | Maximum width of running text | Text, Page |
| `--dc-layout-sidebar` | Width of the side navigation | Sidebar, Page |

## Breakpoints

CSS variables cannot be used in media queries, so the two breakpoints are fixed in the stylesheets
and are not tokens:

- Narrow: `(max-width: 600px)`. Overlays become sheets and layouts collapse to one column.
- Wide: `(min-width: 960px)`. Layouts gain side columns.

Everything works from 320px wide without sideways page scroll.

## data-theme

Set `data-theme="light"` or `data-theme="dark"` on the `<html>` element to choose a mode.
Without the attribute, the mode follows the browser's `prefers-color-scheme`. Changing the
attribute at runtime recolours the page, charts and maps without a re-render, because no colour is
resolved in JavaScript.
