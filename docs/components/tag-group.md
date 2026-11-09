# TagGroup

A row of small labels: filters in force, or choices. Built on React Aria's `TagGroup` and `TagList`.
Tags can carry a remove button, and can be chosen.

```tsx
import { Tag, TagGroup } from "deasil-components";

<TagGroup label="Filters in force" onRemove={(keys) => removeFilters(keys)}>
  <Tag id="country">Country · France</Tag>
  <Tag id="page">Page · /pricing</Tag>
</TagGroup>

<TagGroup label="Interval" selectionMode="single" defaultSelectedKeys={["weekly"]}>
  <Tag id="daily">Daily</Tag>
  <Tag id="weekly">Weekly</Tag>
</TagGroup>
```

## Anatomy

```
.dc-tag-group                        the group
  .dc-tag-group-label                the label (or .dc-visually-hidden with hideLabel)
  .dc-tag-list                       role=grid, or role=group when empty; data-focus-visible
    .dc-tag                          role=row; data-selected, data-hovered, data-focus-visible, data-disabled, data-allows-removing
      .dc-tag-check                  the check glyph, only while chosen
      .dc-tag-text
      .dc-tag-remove                 a button, only with onRemove
```

## Props

`TagGroup`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. Names the group. |
| `hideLabel` | `boolean` | `false` | Keeps the label for assistive technology and takes it off the screen. |
| `emptyState` | `ReactNode` | | Shown when the group has no tags. |
| `onRemove` | `(keys: Set<Key>) => void` | | Gives each tag a remove button and turns on Backspace and Delete. |
| `className` | `string` | | Added after the group's own classes. |

`Tag`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `id` | `Key` | | The tag's key. |
| `textValue` | `string` | the text read from the children | Names the tag, and fills `{filter}` in the remove button name. Wins over the children, so give it when the text is not what you want read. |
| `isDisabled` | `boolean` | `false` | |

Every other prop keeps React Aria's name: `selectionMode`, `selectedKeys`, `defaultSelectedKeys`,
`onSelectionChange`, `disabledKeys`, `onAction` and so on.

## Variants

The group has one look: the soft accent pair, with a chosen tag in the solid accent pair.

- **Remove button.** Its name is the `removeFilter` string with the tag's text, such as "Remove
  filter Country · France", in the active language. Backspace and Delete remove the focused tag, and
  focus moves to a neighbouring tag. When the last tag goes, focus moves to the group, which stays
  in the tab order. To send focus elsewhere, move it yourself from `onRemove`.
- **Chosen.** A chosen tag shows a check glyph as well as its colour.
- **Touch.** Under `(pointer: coarse)` a tag and its remove button are at least
  `--dc-touch-target` tall.
- **Forced colours.** A tag is bordered in `CanvasText`, a chosen tag uses `Highlight` and
  `HighlightText`, and a disabled one uses `GrayText`.

## Departures

- It replaces the earlier chip, which was a span with an optional remove button or remove link. The
  group is now one keyboard stop with arrow-key movement between tags, as a grid.
- There is no remove link. A product that removes filters by navigating can do it from `onRemove`;
  a link that works before the page's script has loaded is a product concern, not the library's.
- The filter-bar wrapper and its "Clear filters" link belong to the product. The library draws the
  tags only.
- A chosen tag is new: the earlier chip had no selection.
