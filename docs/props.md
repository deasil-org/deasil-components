# Props

The same words mean the same thing in every component. Three props carry the look, `variant`,
`tone` and `size`, and each takes a small fixed set of values. Every other prop keeps the name
React Aria Components gives it (`isDisabled`, `onPress`, `selectionMode`, `placement` and so on).

Each of the three shows up in the DOM as a data attribute (`data-variant`, `data-tone` and
`data-size`), so a product can target it in its own CSS.

## variant

How much visual weight a control has. It never changes what the control means.

| Value | Meaning |
|---|---|
| `solid` | Filled with the tone's colour. The strongest, for the main action. |
| `soft` | A quiet tint of the tone, with no border. |
| `outlined` | A border in the tone's colour on the surface. |
| `plain` | No fill and no border until hovered. The lightest. |

## tone

What a control means, never how heavy it looks.

| Value | Meaning |
|---|---|
| `accent` | The product's main colour. The default for a solid control. |
| `neutral` | No particular meaning. The default for every other variant. |
| `danger` | Destructive or wrong: deleting, an error. |
| `success` | Done or good: a saved change, a rising figure. |
| `warning` | Needs attention, but nothing is wrong yet: a limit that is close. |

Never carry a tone in colour alone. Say it in the words (or an icon) as well as the colour, so it
reads in High Contrast, in print and to a screen reader.

## size

The size of a control: its minimum height, its type and its padding. Under `(pointer: coarse)` the
small and medium controls grow to `--dc-touch-target` (44px).

| Value | Meaning |
|---|---|
| `sm` | Compact. `--dc-control-height-sm`. |
| `md` | The default. `--dc-control-height-md`. |
| `lg` | Large. `--dc-control-height-lg`. |

## type-scale step

`Heading` and `Text` also take a `size`, but it is a different vocabulary: a step on the type scale,
the font size the text is set in. These steps are not control sizes, and only `Heading` and `Text`
accept them. The control sizes above never apply to them, and a step never applies to a control.

| Value | Meaning |
|---|---|
| `xs` | `--dc-text-xs`. Captions and labels. `Text` only. |
| `sm` | `--dc-text-sm`. |
| `md` | `--dc-text-md`. Body text. The default for `Text`. |
| `lg` | `--dc-text-lg`. |
| `xl` | `--dc-text-xl`. `Heading` only. |
| `2xl` | `--dc-text-2xl`. `Heading` only. |
| `3xl` | `--dc-text-3xl`. `Heading` only. |
| `4xl` | `--dc-text-4xl`. `Heading` only. |
| `display` | `--dc-text-display`. The largest. `Heading` only. |

`sm`, `md` and `lg` happen to be spelled the same in both vocabularies, but they mean different
things: `<Button size="sm">` sets the height of a control, and `<Text size="sm">` sets the size of
type.

A `Heading` has a `level` (`1` to `6`), which decides the element and the document outline, and a
`size`, which decides how it looks. When `size` is left out, level 1 is `3xl`, level 2 is `2xl`,
level 3 is `xl`, level 4 is `lg`, and levels 5 and 6 are `md`.

`Text` has no `tone`. It takes `muted`, a boolean, which draws the text in `--dc-color-text-muted`
for secondary information, and `weight`, one of `regular`, `medium`, `semibold` and `bold`.

## Which components accept which

| Component | `variant` | `tone` | `size` |
|---|---|---|---|
| Button, LinkButton | all four | all five | `sm`, `md`, `lg` |
| ToggleButton | all four | all five | `sm`, `md`, `lg` |
| ToggleButtonGroup, SegmentedLinks | | | `sm`, `md`, `lg` |
| AlertDialog | | the five tones, for its confirm button | |
| Badge | `solid`, `soft` | all five | |
| Link | | `accent`, `neutral` | |
| MenuItem | | `neutral`, `danger` | |
| Meter | | `accent`, `success`, `warning`, `danger` | |
| FormMessage | | `danger`, `success` | |
| Modal | | | `sm`, `md`, `lg` |
| Icon | | | `sm`, `md`, `lg` |
| Heading | | | type-scale steps `sm` to `display` |
| Text | | | type-scale steps `xs` to `lg` |

Fields (TextField, SearchField, NumberField, CodeField, Select, ComboBox, Checkbox and the rest)
take none of the three: a field is one size, and its state (invalid, disabled, read-only) comes
from React Aria's own props.

## Other names

Everything else uses React Aria's names, so a product that knows React Aria already knows them:

- Disabled is `isDisabled`, read-only is `isReadOnly`, required is `isRequired`, invalid is
  `isInvalid`, pending is `isPending`.
- Events are `onPress`, `onChange`, `onSelectionChange`, `onOpenChange`, `onAction`.
- Controlled and uncontrolled values are `value` and `defaultValue`, `isOpen` and `defaultOpen`,
  `selectedKeys` and `defaultSelectedKeys`.
- `Section` takes `surface`, `"plain"` or `"raised"`, for the background it sits on. It is not a `tone`, because a surface carries no meaning.
- A field's visible name is `label`, its help is `description`, its error is `errorMessage`.
- A group with no visible text of its own is named with `aria-label`: `ToggleButtonGroup`, `SegmentedLinks` and `Pagination` all take it. An item's `label` (a link in `SegmentedLinks`) is visible text.
- A number that is not a variant's size has its own name: `pageSize` for the rows in a page, `cohortSize` for the people in a retention cohort. `size` is always `"sm" | "md" | "lg"`.
- A way to change a value is `on<Value>Change`: `Pagination` takes `onPageChange`.

## Mapping from earlier names

Earlier versions of these components and styles used different names. This table maps them to the
library's.

Variants:

| Earlier | Now |
|---|---|
| `variant="primary"` | `variant="solid" tone="accent"` |
| `variant="secondary"` | `variant="outlined" tone="neutral"` |
| `variant="quiet"` | `variant="plain" tone="neutral"` |
| `variant="danger"` | `variant="outlined" tone="danger"` |

Tokens and classes:

| Earlier | Now |
|---|---|
| `--s1` to `--s9` | `--dc-space-1` to `--dc-space-9` |
| `--radius` | `--dc-radius-panel` |
| `--radius-sm` | `--dc-radius-control` |
| `--accent-text` | `--dc-color-on-accent` |
| `--accent-soft-text` | `--dc-color-on-accent-soft` |
| `--up` | `--dc-color-success` |
| `--font-ui` | `--dc-font-body`, and `--dc-font-heading` |
| `--page` | `--dc-layout-page` |
| `--measure` | `--dc-layout-measure` |
| any other `--x` | `--dc-color-x`, or the group it belongs to |
| `.ui-*` classes | `.dc-*` |

The earlier design had no neutral, success or warning colours of its own. The library's themes choose
values for them that pass contrast, and change none of the values the earlier design already used.
See [tokens](tokens.md) for every token.
