# ToggleButton and ToggleButtonGroup

`ToggleButton` is a button that stays pressed: bold, a filter, a view. `ToggleButtonGroup` is a
pill of a few options with exactly one chosen, such as a currency or monthly against yearly.

```tsx
import { ToggleButton, ToggleButtonGroup } from "deasil-components";

<ToggleButton>Bold</ToggleButton>

<ToggleButtonGroup aria-label="Billing" defaultSelectedKeys={["monthly"]}>
  <ToggleButton id="monthly">Monthly</ToggleButton>
  <ToggleButton id="yearly">Yearly</ToggleButton>
</ToggleButtonGroup>
```

## Anatomy

```
.dc-toggle-group[data-size]                 the group, role="radiogroup"
  .dc-toggle-button[data-grouped]           each option, role="radio"

.dc-button.dc-toggle-button                 a standalone toggle, aria-pressed
```

## Props

**ToggleButton**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"solid" \| "soft" \| "outlined" \| "plain"` | `"outlined"` | Ignored inside a group. |
| `tone` | `"accent" \| "neutral" \| "danger" \| "success" \| "warning"` | `"neutral"` | Ignored inside a group. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Ignored inside a group; the group sets it. |

`isSelected`, `defaultSelected`, `onChange`, `isDisabled` and `id` keep React Aria's names.

**ToggleButtonGroup**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Applies to every option. |
| `disallowEmptySelection` | `boolean` | `true` | Pressing the chosen option again keeps it chosen. |

The group is always single selection. `selectedKeys`, `defaultSelectedKeys`, `onSelectionChange`,
`aria-label`, `aria-labelledby` and `isDisabled` keep React Aria's names. Give the group a name.

## Variants

A standalone toggle is drawn as a `Button` of the same variant and tone (see button.md). When
chosen it takes the soft colours of its tone, `on-<tone>-soft` on `<tone>-soft`. A chosen solid
toggle is already the strongest, so it takes `on-<tone>` on `<tone>-hover` with a ring in the text
colour.

In a group, options are text-muted on the surface, text on hover, and the chosen one is
`on-accent-soft` on `accent-soft` in semibold, so the choice does not rest on colour alone. The
arrow keys move between options. Heights come from `--dc-control-height-<size>`, so a coarse pointer
grows them to the touch target.

## Departures

Compared with the earlier version (`Segmented`):

- The group takes children, the options as `ToggleButton`s with ids, instead of an `options` array
  and an `onChange(id)` callback. Selection is React Aria's `selectedKeys` and `onSelectionChange`.
- The pill has no inner padding: the chosen option fills the pill to its border, and each option is
  as tall as the control height (44px on touch) rather than 34px inside a padded pill.
- Standalone `ToggleButton` is new.
- Sizes are `sm`, `md` and `lg`.

Compared with other systems: React Spectrum's ToggleButtonGroup and Material's segmented and
toggle button groups also express single choice as a group; Material's ToggleButtonGroup
defaults to multiple selection and may be empty, while this one is always single and never empty,
which suits a choice between options. Joy UI's ToggleButtonGroup takes `variant`, `color` and
`size` on the group; here the group draws its own look and takes only `size`.
