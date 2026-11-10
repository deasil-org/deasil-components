# Menu

A button that opens a list of actions or links, built on React Aria's `MenuTrigger` and `Menu`. The
list opens beside the button, or as a bottom sheet at 600px and narrower. It keeps React Aria's
behaviour: arrow keys, type-ahead, Escape to close, and focus returned to the button.

```tsx
import { Pencil } from "lucide-react";
import { Button } from "react-aria-components";
import { Menu, MenuItem, MenuSection, MenuSeparator, SubmenuTrigger } from "deasil-components";

<Menu label="Document" trigger={<Button>Actions</Button>} onAction={(key) => run(key)}>
  <MenuItem id="rename" label="Rename" icon={Pencil} shortcut="F2" />
  <SubmenuTrigger id="share" label="Share">
    <MenuItem id="email" label="Email" />
    <MenuItem id="link" label="Copy link" />
  </SubmenuTrigger>
  <MenuSeparator />
  <MenuItem id="delete" label="Delete document" tone="danger" />
</Menu>
```

Items given as data go inside the same `Menu`, through `MenuItems`:

```tsx
<Menu label="Account" trigger={<Button>Account</Button>}>
  <MenuItems
    items={[
      { id: "profile", label: "Profile", href: "/profile" },
      { id: "out", label: "Sign out", tone: "danger", onAction: signOut },
    ]}
  />
</Menu>
```

## Anatomy

```
Wide screens:  .dc-popover > .dc-menu
Phones:        .dc-sheet-overlay > .dc-sheet > .dc-sheet-dialog > .dc-menu-views > .dc-menu

.dc-menu                             role=menu
  .dc-option-section                 a MenuSection
    .dc-option-section-title
  .dc-menu-separator
  .dc-option.dc-menu-item            data-tone, data-selected, data-focused, data-disabled, data-has-submenu
    .dc-option-icon
    .dc-option-text (.dc-option-label, .dc-option-description)
    .dc-menu-shortcut                a kbd
    .dc-menu-chevron                 on an item that opens a submenu
    .dc-option-check                 on a chosen item
```

Items share the `dc-option` rules with `Select` and `ListBox`, so the three lists look alike.

## Props

`Menu`:

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. Names the sheet's dialog on a phone, and is the menu's fallback name. At the top level the trigger names the menu (see Naming). |
| `trigger` | `ReactElement` | | Required. The button that opens the menu. |
| `children` | items, sections, separators, submenus | | Required. |
| `placement` | React Aria placement | `"bottom start"` | Wide screens only. |
| `isOpen`, `defaultOpen`, `onOpenChange` | | | Control the open state. |
| `className` | `string` | | Added after `dc-menu`. |

Every other prop keeps React Aria's name: `onAction`, `selectionMode`, `selectedKeys`,
`defaultSelectedKeys`, `onSelectionChange`, `disabledKeys` and so on.

`MenuItem`: `id`, `label` (required), `description`, `icon`, `shortcut`, `tone`
(`"neutral"` or `"danger"`, default `"neutral"`), `href`, `onAction`, `isDisabled`. `MenuSection`
takes a `title`. `SubmenuTrigger` takes `id`, `label`, `description`, `icon`, `isDisabled` and the
submenu's items as `children`. `MenuItems` takes `items`, each with the `MenuItem` props.

## Variants

| Tone | Use |
|---|---|
| `neutral` | The default. |
| `danger` | A destructive action. Uses the danger tone; on hover and focus the item takes the soft danger background. |

**Naming.** At the top level, the trigger names the menu: React Aria points the menu's
`aria-labelledby` at the trigger, and that wins over `aria-label`, so a screen reader announces
"Actions, menu" for the example above. `label` names the sheet's dialog on a phone, and the menu itself
when nothing links it to a trigger, so write it to match what the trigger says. A submenu is named by
its own `label`.

**Danger.** `tone="danger"` colours an item, and colour alone never carries meaning. Say it in the
label ("Delete account", not "Account") or with an icon, so it still reads in High Contrast, in a
grey-scale print and to a screen reader. The item has no other marker of its own.

**Selection.** `selectionMode="single"` or `"multiple"` makes items `menuitemradio` or
`menuitemcheckbox`. A chosen item carries a check, so it is never shown by colour alone. A single
choice closes the menu; multiple choices keep it open.

**Shortcut.** It is drawn with a `kbd` and linked as the item's description, so the item's name is
the label alone. It shows the shortcut; it does not bind it.

**Submenus on phones.** A second popover over a bottom sheet cannot be used with a thumb, so on a
phone a submenu opens inside the same sheet. It takes the place of the menu, titled with the
submenu's label and led by a back item. Back, Escape and the back arrow key return to the menu
above, with focus on the item that opened the submenu; Escape at the top closes the sheet. Wide
screens use React Aria's submenu popover: ArrowRight opens it, ArrowLeft or Escape closes it.

Items are `--dc-control-height-md` tall, and at least `--dc-touch-target` under `(pointer: coarse)`.
In forced-colours mode the focused item uses `Highlight` and `HighlightText`, and the separator is
a border.

## Departures

Compared with the earlier version:

- It takes items as children, with sections, separators, submenus and keyboard shortcuts. The `items`
  array is still available through `MenuItems`, and renders the same elements.
- It opens as a bottom sheet on phones, with submenus drilled into the sheet.
- Items can be destructive with `tone="danger"`, and carry an icon, a description and a shortcut.
- It supports single and multiple selection, shown with a check.
- The button is passed as `trigger` as before, and `label` is now required: it names the sheet on a
  phone, where the earlier version labelled the list only. The popover surface, radii, spacing and motion are tokens.
- A submenu's items act on their own `onAction`; the menu's `onAction`, `selectionMode` and
  `selectedKeys` apply to its own items only.
