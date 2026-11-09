# ListBox

A list of options on the page, not in a popup, built on React Aria's `ListBox`. It takes the same
options and sections as `Select` and draws them the same way, with single or multiple selection.

```tsx
import { ListBox, SelectOption, SelectSection } from "deasil-components";

<ListBox label="Country" selectionMode="single" items={[
  { id: "ca", label: "Canada", description: "North America" },
  { id: "fr", label: "France" },
]} />

<ListBox label="Region" selectionMode="multiple">
  <SelectSection title="Europe">
    <SelectOption id="fr" label="France" />
  </SelectSection>
</ListBox>
```

## Anatomy

```
.dc-listbox.dc-listbox-standalone    role=listbox; data-focus-visible
  .dc-option-section > .dc-option-section-title, .dc-option
  .dc-option                         data-selected, data-focused, data-disabled
    .dc-option-icon, .dc-option-text (.dc-option-label, .dc-option-description), .dc-option-check
```

The option rules are the ones `Select` and `Menu` use. Standalone, the list draws the surface,
border and radius that a popover would give it.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. Names the list. |
| `items` | `{ id: string; label: string; description?: string; icon?: LucideIcon }[]` | | The options as data. |
| `children` | `SelectOption` and `SelectSection` | | The options, for lists with sections. Use `items` or `children`. |
| `className` | `string` | | Added after the list's own classes. |

Every other prop keeps React Aria's name: `selectionMode`, `selectedKeys`, `defaultSelectedKeys`,
`onSelectionChange`, `disabledKeys`, `onAction`, `autoFocus` and so on.

## Variants

The list has one look. A chosen option carries a check and a heavier label, so it is never shown by
colour alone. Options are `--dc-control-height-md` tall, and at least `--dc-touch-target` under
`(pointer: coarse)`. In forced-colours mode the focused option uses `Highlight` and `HighlightText`
and a disabled option uses `GrayText`.

## Departures

- It is a new component: the earlier version had the list only inside `Select`.
- It shares `SelectOption` and `SelectSection`, so a list written for one works in the other.
- It sets no height. Give it a `max-height` and it scrolls.
