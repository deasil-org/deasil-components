# Disclosure and DisclosureGroup

A trigger that shows and hides a panel, such as a question and its answer, built on React Aria's
`Disclosure`, `DisclosurePanel` and `DisclosureGroup`. The trigger is a button that reports
`aria-expanded`, inside a heading. `DisclosureGroup` stacks several and shares their open state.

```tsx
import { Disclosure, DisclosureGroup } from "deasil-components";

<DisclosureGroup allowsMultipleExpanded>
  <Disclosure id="install" title="How do I install it?">Add one line to your pages.</Disclosure>
  <Disclosure id="data" title="What does it count?">Visits and events.</Disclosure>
</DisclosureGroup>
```

## Anatomy

```
.dc-disclosure-group                 optional container
  .dc-disclosure                     data-expanded, data-disabled
    h3.dc-disclosure-heading         level set by headingLevel
      button.dc-disclosure-trigger   aria-expanded
        .dc-disclosure-icon          a chevron, aria-hidden
        .dc-disclosure-title
    .dc-disclosure-panel             role=group
      .dc-disclosure-content
```

## Props

`Disclosure`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `ReactNode` | required | The words on the trigger. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | The heading that holds the trigger. |
| `id` | `Key` | | Required inside a group; matches `expandedKeys`. |
| `isExpanded`, `defaultExpanded`, `onExpandedChange` | | | As in React Aria. |
| `isDisabled` | `boolean` | `false` | |
| `className` | `string` | | Added after `dc-disclosure`. |

`DisclosureGroup`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `allowsMultipleExpanded` | `boolean` | `false` | By default opening one closes the others. |
| `expandedKeys`, `defaultExpandedKeys`, `onExpandedChange` | | | As in React Aria. |
| `isDisabled` | `boolean` | `false` | |
| `className` | `string` | | Added after `dc-disclosure-group`. |

## Variants

The expanded state is shown by the chevron turning from pointing along the reading direction to
pointing down, not by colour. In right-to-left text the closed chevron points left. The panel's
height animates with `--dc-motion-normal`; under `prefers-reduced-motion: reduce` the height and the
chevron change at once. Under a coarse pointer the trigger reaches `--dc-touch-target`. In forced
colours the focus ring is `Highlight` and a disabled trigger is `GrayText`. Long titles wrap.

## Departures

This component has no counterpart in the earlier version. The group is a stack of
hairline-separated rows rather than cards, so it sits in a page without a box around it.
